"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createSseParser } from "@/lib/sse";
import {
  CHAT_API_URL,
  CHAT_API_KEY,
  CHAT_CONFIGURED,
  COLD_FIRST_BYTE_MS,
  HISTORY_MESSAGES,
  MAX_MESSAGE_CHARS,
  WAKING_NOTICE_MS,
} from "@/lib/chat-config";
import { getSessionId, lastPing, loadMessages, rememberPing, saveMessages, uid } from "@/lib/chat-storage";
import type { ChatErrorKind, ChatMessage, ChatReference } from "@/lib/chat-types";

export interface UseChatReturn {
  messages: ChatMessage[];
  isStreaming: boolean;
  isWaking: boolean;
  error: string | null;
  sendMessage: (text: string) => Promise<void>;
  stopGeneration: () => void;
  clearChat: () => void;
  isConfigured: boolean;
}

/** AbortController for the in-flight request, so we can stop mid-stream. */
let activeController: AbortController | null = null;

export function useChat(): UseChatReturn {
  // Empty on SSR so server/client markup match; hydrate from sessionStorage after mount.
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isWaking, setIsWaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Defer until send/mount: calling getSessionId during render breaks Next prerender.
  const sessionIdRef = useRef<string | null>(null);
  const wakingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const healthPinged = useRef(false);

  const ensureSessionId = useCallback(() => {
    if (!sessionIdRef.current) sessionIdRef.current = getSessionId();
    return sessionIdRef.current;
  }, []);

  /** Restore persisted history after mount (sessionStorage is client-only). */
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setMessages(loadMessages());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Silent /health ping on mount so Render free tier warms up before first message. */
  useEffect(() => {
    if (!CHAT_CONFIGURED || healthPinged.current) return;
    healthPinged.current = true;
    (async () => {
      try {
        await fetch(`${CHAT_API_URL}/health`, { cache: "no-store" });
        rememberPing();
      } catch {
        // Health check failed (API not running yet): ignore silently.
      }
    })();
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
    saveMessages([]);
    setError(null);
    setIsWaking(false);
    setIsStreaming(false);
  }, []);

  const stopGeneration = useCallback(() => {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    setIsStreaming(false);
    setIsWaking(false);
    if (wakingTimer.current) {
      clearTimeout(wakingTimer.current);
      wakingTimer.current = null;
    }
    // Mark the last assistant message as stopped.
    setMessages((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i--) {
        if (next[i].role === "assistant" && (next[i].status === "streaming" || next[i].status === "pending")) {
          next[i] = { ...next[i], status: "stopped" };
          break;
        }
      }
      saveMessages(next);
      return next;
    });
  }, []);

  const handleError = useCallback((code: string, message: string) => {
    setIsStreaming(false);
    setIsWaking(false);
    if (wakingTimer.current) {
      clearTimeout(wakingTimer.current);
      wakingTimer.current = null;
    }
    activeController = null;

    const known: ChatErrorKind[] = [
      "offline",
      "network",
      "timeout",
      "rate_limited",
      "forbidden",
      "invalid",
      "unavailable",
      "not_configured",
    ];
    const kind: ChatErrorKind = known.includes(code as ChatErrorKind)
      ? (code as ChatErrorKind)
      : "unavailable";

    let friendly = message;
    if (code === "rate_limited") friendly = "Too many messages. Please wait a moment and try again.";
    else if (code === "unavailable" || code === "offline")
      friendly = "The assistant is unavailable right now. Please try again later.";
    else if (code === "forbidden") friendly = "This site is not allowed to call the assistant.";
    else if (code === "not_configured") friendly = "The assistant is not configured yet.";
    else if (code === "timeout") friendly = "The assistant took too long to respond.";
    else if (code === "network") friendly = "Could not reach the assistant. Check your connection.";
    else friendly = "Something went wrong. Please try again.";

    setError(friendly);

    setMessages((prev) => {
      const next = [...prev];
      const idx = next.findLastIndex((m) => m.role === "assistant" && m.status === "streaming");
      if (idx !== -1) {
        next[idx] = {
          ...next[idx],
          status: "error",
          error: { kind, message: friendly },
        };
      }
      saveMessages(next);
      return next;
    });
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!CHAT_CONFIGURED) {
        setError("Chat assistant is not configured yet. Set NEXT_PUBLIC_API_URL and try again.");
        return;
      }
      if (!text.trim()) return;
      if (text.length > MAX_MESSAGE_CHARS) {
        setError(`Message too long (max ${MAX_MESSAGE_CHARS} characters).`);
        return;
      }

      // Stop any in-flight stream.
      stopGeneration();

      const userMsg: ChatMessage = {
        id: uid(),
        role: "user",
        content: text.trim(),
        status: "done",
      };

      const assistantMsg: ChatMessage = {
        id: uid(),
        role: "assistant",
        content: "",
        status: "streaming",
      };

      setMessages((prev) => {
        const next = [...prev, userMsg, assistantMsg];
        saveMessages(next);
        return next;
      });
      setIsStreaming(true);
      setIsWaking(false);
      setError(null);

      const controller = new AbortController();
      activeController = controller;

      // Build history: last N assistant+user turns before this message.
      const history = messages
        .slice(-HISTORY_MESSAGES * 2)
        .map((m) => ({ role: m.role, content: m.content }));

      // If no recent health ping, assume cold start and warn after WAKING_NOTICE_MS.
      const sinceLastPing = Date.now() - lastPing();
      const coldStart = sinceLastPing > COLD_FIRST_BYTE_MS || lastPing() === 0;
      if (coldStart) {
        wakingTimer.current = setTimeout(() => setIsWaking(true), WAKING_NOTICE_MS);
      }

      try {
        const res = await fetch(`${CHAT_API_URL}/api/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(CHAT_API_KEY ? { "X-API-Key": CHAT_API_KEY } : {}),
          },
          body: JSON.stringify({
            session_id: ensureSessionId(),
            message: text.trim(),
            history,
            stream: true,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          if (res.status === 429) throw Object.assign(new Error("rate_limited"), { code: "rate_limited" });
          if (res.status === 403) throw Object.assign(new Error("forbidden"), { code: "forbidden" });
          if (res.status === 503) throw Object.assign(new Error("unavailable"), { code: "unavailable" });
          const errText = await res.text().catch(() => "");
          throw new Error(errText || `Server responded ${res.status}`);
        }

        const parser = createSseParser((event) => {
          if (controller.signal.aborted) return;
          const data = event.data;

          if (event.event === "sources") {
            try {
              const parsed = JSON.parse(data) as {
                sources?: string[];
                references?: ChatReference[];
              };
              setMessages((prev) => {
                const next = [...prev];
                const idx = next.findLastIndex((m) => m.role === "assistant" && m.status === "streaming");
                if (idx !== -1) {
                  next[idx] = { ...next[idx], references: parsed.references };
                }
                saveMessages(next);
                return next;
              });
            } catch {
              // ignore malformed sources event
            }
            return;
          }

          if (event.event === "token") {
            try {
              const parsed = JSON.parse(data) as { text: string };
              if (wakingTimer.current) {
                clearTimeout(wakingTimer.current);
                wakingTimer.current = null;
                setIsWaking(false);
              }
              setMessages((prev) => {
                const next = [...prev];
                const idx = next.findLastIndex((m) => m.role === "assistant" && m.status === "streaming");
                if (idx !== -1) {
                  next[idx] = { ...next[idx], content: next[idx].content + parsed.text };
                }
                saveMessages(next);
                return next;
              });
            } catch {
              // ignore malformed token
            }
            return;
          }

          if (event.event === "done") {
            try {
              const parsed = JSON.parse(data) as {
                sources?: string[];
                references?: ChatReference[];
                grounded?: boolean;
                suggestions?: string[];
              };
              setMessages((prev) => {
                const next = [...prev];
                const idx = next.findLastIndex((m) => m.role === "assistant" && m.status === "streaming");
                if (idx !== -1) {
                  next[idx] = {
                    ...next[idx],
                    status: "done",
                    references: parsed.references,
                    suggestions: parsed.suggestions,
                  };
                }
                saveMessages(next);
                return next;
              });
              setIsStreaming(false);
              setIsWaking(false);
              if (wakingTimer.current) {
                clearTimeout(wakingTimer.current);
                wakingTimer.current = null;
              }
              activeController = null;
              rememberPing();
            } catch {
              setIsStreaming(false);
              setIsWaking(false);
              activeController = null;
            }
            return;
          }

          if (event.event === "error") {
            try {
              const parsed = JSON.parse(data) as { code: string; message: string };
              handleError(parsed.code, parsed.message);
            } catch {
              handleError("unavailable", data);
            }
            return;
          }
        });

        const streamReader = res.body.pipeThrough(new TextDecoderStream()).getReader();

        for (;;) {
          if (controller.signal.aborted) break;
          const { value, done } = await streamReader.read();
          if (done) break;
          parser.push(value);
        }
        parser.end();

        if (!controller.signal.aborted) {
          // Stream ended without a "done" event: mark last message as done.
          setMessages((prev) => {
            const next = [...prev];
            const idx = next.findLastIndex((m) => m.role === "assistant" && m.status === "streaming");
            if (idx !== -1) next[idx] = { ...next[idx], status: "done" };
            saveMessages(next);
            return next;
          });
          setIsStreaming(false);
          setIsWaking(false);
          activeController = null;
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          // User stopped generation: already handled by stopGeneration.
          return;
        }
        const code =
          err && typeof err === "object" && "code" in err && typeof err.code === "string"
            ? err.code
            : "network";
        handleError(code, err instanceof Error ? err.message : "Request failed.");
      }
    },
    [messages, ensureSessionId, stopGeneration, handleError],
  );

  return {
    messages,
    isStreaming,
    isWaking,
    error,
    sendMessage,
    stopGeneration,
    clearChat,
    isConfigured: CHAT_CONFIGURED,
  };
}
