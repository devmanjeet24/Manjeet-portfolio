"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHAT_API_KEY,
  CHAT_API_URL,
  CHAT_CONFIGURED,
  COLD_FIRST_BYTE_MS,
  HISTORY_MESSAGES,
  MAX_MESSAGE_CHARS,
  WAKING_NOTICE_MS,
  WARM_FIRST_BYTE_MS,
} from "@/lib/chat-config";
import {
  getSessionId,
  lastPing,
  loadMessages,
  rememberPing,
  saveMessages,
  uid,
} from "@/lib/chat-storage";
import { createSseParser } from "@/lib/sse";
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

let activeController: AbortController | null = null;

function friendlyError(
  code: string,
  fallback: string,
): { kind: ChatErrorKind; message: string } {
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
    : code === "network"
      ? "network"
      : "unavailable";

  if (code === "rate_limited")
    return { kind, message: "Too many messages. Please wait a moment and try again." };
  if (code === "unavailable" || code === "offline")
    return {
      kind,
      message: "The assistant is unavailable right now. Please try again later.",
    };
  if (code === "forbidden")
    return { kind, message: "This site is not allowed to call the assistant." };
  if (code === "not_configured")
    return { kind, message: "The assistant is not configured yet." };
  if (code === "timeout")
    return { kind, message: "The assistant took too long to respond. Please try again." };
  if (code === "network" || code === "offline")
    return {
      kind: code === "offline" ? "offline" : "network",
      message: "Could not reach the assistant. Check your connection.",
    };
  if (fallback && fallback.length < 160 && !fallback.startsWith("{"))
    return { kind, message: fallback };
  return { kind, message: "Something went wrong. Please try again." };
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isWaking, setIsWaking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesRef = useRef<ChatMessage[]>([]);
  const sessionIdRef = useRef<string | null>(null);
  const wakingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstByteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const healthPinged = useRef(false);
  const gotFirstByte = useRef(false);

  messagesRef.current = messages;

  const ensureSessionId = useCallback(() => {
    if (!sessionIdRef.current) sessionIdRef.current = getSessionId();
    return sessionIdRef.current;
  }, []);

  const clearTimers = useCallback(() => {
    if (wakingTimer.current) {
      clearTimeout(wakingTimer.current);
      wakingTimer.current = null;
    }
    if (firstByteTimer.current) {
      clearTimeout(firstByteTimer.current);
      firstByteTimer.current = null;
    }
  }, []);

  /** Restore persisted history after mount (sessionStorage is client-only). */
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const loaded = loadMessages();
      setMessages(loaded);
      messagesRef.current = loaded;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Silent /health ping so a cold Render instance can wake before the first question. */
  useEffect(() => {
    if (!CHAT_CONFIGURED || healthPinged.current) return;
    healthPinged.current = true;
    void (async () => {
      try {
        await fetch(`${CHAT_API_URL}/health`, { cache: "no-store" });
        rememberPing();
      } catch {
        // Ignore: the API may simply be offline locally.
      }
    })();
  }, []);

  const clearChat = useCallback(() => {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    clearTimers();
    setMessages([]);
    messagesRef.current = [];
    saveMessages([]);
    setError(null);
    setIsWaking(false);
    setIsStreaming(false);
  }, [clearTimers]);

  const stopGeneration = useCallback(() => {
    if (activeController) {
      activeController.abort();
      activeController = null;
    }
    clearTimers();
    setIsStreaming(false);
    setIsWaking(false);
    setMessages((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i--) {
        if (
          next[i].role === "assistant" &&
          (next[i].status === "streaming" || next[i].status === "pending")
        ) {
          next[i] = { ...next[i], status: "stopped" };
          break;
        }
      }
      saveMessages(next);
      messagesRef.current = next;
      return next;
    });
  }, [clearTimers]);

  const fail = useCallback(
    (code: string, detail = "") => {
      clearTimers();
      activeController = null;
      setIsStreaming(false);
      setIsWaking(false);
      const { kind, message } = friendlyError(code, detail);
      setError(message);
      setMessages((prev) => {
        const next = [...prev];
        const idx = next.findLastIndex(
          (m) =>
            m.role === "assistant" &&
            (m.status === "streaming" || m.status === "pending"),
        );
        if (idx !== -1) {
          next[idx] = {
            ...next[idx],
            status: "error",
            error: { kind, message },
          };
        }
        saveMessages(next);
        messagesRef.current = next;
        return next;
      });
    },
    [clearTimers],
  );

  const sendMessage = useCallback(
    async (text: string) => {
      if (!CHAT_CONFIGURED) {
        setError(
          "Chat assistant is not configured yet. Set NEXT_PUBLIC_API_URL and try again.",
        );
        return;
      }
      const trimmed = text.trim();
      if (!trimmed) return;
      if (trimmed.length > MAX_MESSAGE_CHARS) {
        setError(`Message too long (max ${MAX_MESSAGE_CHARS} characters).`);
        return;
      }
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        fail("offline");
        return;
      }

      if (activeController) {
        activeController.abort();
        activeController = null;
      }
      clearTimers();

      const userMsg: ChatMessage = {
        id: uid(),
        role: "user",
        content: trimmed,
        status: "done",
      };
      const assistantMsg: ChatMessage = {
        id: uid(),
        role: "assistant",
        content: "",
        status: "streaming",
      };

      const prior = messagesRef.current;
      const nextMessages = [...prior, userMsg, assistantMsg];
      messagesRef.current = nextMessages;
      setMessages(nextMessages);
      saveMessages(nextMessages);
      setIsStreaming(true);
      setIsWaking(false);
      setError(null);
      gotFirstByte.current = false;

      const controller = new AbortController();
      activeController = controller;

      const history = prior
        .filter((m) => m.content && (m.role === "user" || m.role === "assistant"))
        .slice(-HISTORY_MESSAGES * 2)
        .map((m) => ({ role: m.role, content: m.content }));

      const sinceLastPing = Date.now() - lastPing();
      const coldStart = lastPing() === 0 || sinceLastPing > COLD_FIRST_BYTE_MS;
      const firstByteBudget = coldStart ? COLD_FIRST_BYTE_MS : WARM_FIRST_BYTE_MS;

      wakingTimer.current = setTimeout(() => {
        if (!gotFirstByte.current) setIsWaking(true);
      }, WAKING_NOTICE_MS);

      firstByteTimer.current = setTimeout(() => {
        if (!gotFirstByte.current && activeController === controller) {
          controller.abort();
          fail("timeout");
        }
      }, firstByteBudget);

      const markFirstByte = () => {
        if (gotFirstByte.current) return;
        gotFirstByte.current = true;
        setIsWaking(false);
        if (wakingTimer.current) {
          clearTimeout(wakingTimer.current);
          wakingTimer.current = null;
        }
        if (firstByteTimer.current) {
          clearTimeout(firstByteTimer.current);
          firstByteTimer.current = null;
        }
      };

      try {
        const res = await fetch(`${CHAT_API_URL}/api/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(CHAT_API_KEY ? { "X-API-Key": CHAT_API_KEY } : {}),
          },
          body: JSON.stringify({
            session_id: ensureSessionId(),
            message: trimmed,
            history,
            stream: true,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          if (res.status === 429) {
            fail("rate_limited");
            return;
          }
          if (res.status === 403) {
            fail("forbidden");
            return;
          }
          if (res.status === 503) {
            fail("unavailable");
            return;
          }
          const errText = await res.text().catch(() => "");
          fail("unavailable", errText);
          return;
        }

        const updateAssistant = (patch: Partial<ChatMessage>) => {
          setMessages((prev) => {
            const next = [...prev];
            const idx = next.findLastIndex(
              (m) =>
                m.id === assistantMsg.id ||
                (m.role === "assistant" && m.status === "streaming"),
            );
            if (idx !== -1) next[idx] = { ...next[idx], ...patch };
            messagesRef.current = next;
            return next;
          });
        };

        const appendToken = (token: string) => {
          setMessages((prev) => {
            const next = [...prev];
            const idx = next.findLastIndex(
              (m) =>
                m.id === assistantMsg.id ||
                (m.role === "assistant" && m.status === "streaming"),
            );
            if (idx !== -1)
              next[idx] = { ...next[idx], content: next[idx].content + token };
            messagesRef.current = next;
            return next;
          });
        };

        const parser = createSseParser((event) => {
          if (controller.signal.aborted) return;
          const data = event.data;

          if (event.event === "sources") {
            try {
              const parsed = JSON.parse(data) as { references?: ChatReference[] };
              updateAssistant({ references: parsed.references });
            } catch {
              // ignore
            }
            return;
          }

          if (event.event === "token") {
            try {
              const parsed = JSON.parse(data) as { text: string };
              markFirstByte();
              if (parsed.text) appendToken(parsed.text);
            } catch {
              // ignore
            }
            return;
          }

          if (event.event === "done") {
            try {
              const parsed = JSON.parse(data) as {
                references?: ChatReference[];
                suggestions?: string[];
              };
              markFirstByte();
              setMessages((prev) => {
                const next = [...prev];
                const idx = next.findLastIndex(
                  (m) =>
                    m.id === assistantMsg.id ||
                    (m.role === "assistant" && m.status === "streaming"),
                );
                if (idx !== -1) {
                  next[idx] = {
                    ...next[idx],
                    status: "done",
                    references: parsed.references ?? next[idx].references,
                    suggestions: parsed.suggestions,
                  };
                }
                saveMessages(next);
                messagesRef.current = next;
                return next;
              });
              setIsStreaming(false);
              setIsWaking(false);
              activeController = null;
              rememberPing();
            } catch {
              fail("unavailable");
            }
            return;
          }

          if (event.event === "error") {
            try {
              const parsed = JSON.parse(data) as { code: string; message: string };
              fail(parsed.code || "unavailable", parsed.message);
            } catch {
              fail("unavailable", data);
            }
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
          setMessages((prev) => {
            const next = [...prev];
            const idx = next.findLastIndex(
              (m) =>
                m.id === assistantMsg.id ||
                (m.role === "assistant" && m.status === "streaming"),
            );
            if (idx !== -1 && next[idx].status === "streaming") {
              next[idx] = { ...next[idx], status: "done" };
            }
            saveMessages(next);
            messagesRef.current = next;
            return next;
          });
          setIsStreaming(false);
          setIsWaking(false);
          activeController = null;
          if (gotFirstByte.current) rememberPing();
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (typeof navigator !== "undefined" && navigator.onLine === false) {
          fail("offline");
          return;
        }
        fail("network", err instanceof Error ? err.message : "");
      }
    },
    [clearTimers, ensureSessionId, fail],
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
