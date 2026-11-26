"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Copy, X, Sparkles, Minus, MessageCircle, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { cn } from "@/lib/cn";
import { onOpenChat, openChat } from "@/lib/chat-events";
import { toSourceChips } from "@/lib/chat-sources";
import { useChat } from "./useChat";
import type { ChatMessage, ChatReference } from "@/lib/chat-types";

const PANEL_WIDTH = 400;
const PANEL_HEIGHT = 600;

const WELCOME_MESSAGE =
  "Hello! I can answer questions about Manjeet’s work — projects, skills, experience, and more. Try one of the suggestions below, or type your own.";

/* ------------------------------------------------------------------ */
/*  Simple markdown renderer (bold, italic, inline code, links, code  */
/*  blocks, line breaks, bullet lists)                                */
/* ------------------------------------------------------------------ */
function MarkdownRenderer({ text }: { text: string }) {
  const paragraphs = text.split(/\n\n+/);
  return (
    <div className="prose-sm text-sm leading-relaxed">
      {paragraphs.map((p, i) => {
        const trimmed = p.trim();
        if (!trimmed) return null;

        // Bullet list
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const items = trimmed.split("\n").filter((l) => l.startsWith("- ") || l.startsWith("* "));
          return (
            <ul key={i} className="list-disc list-inside space-y-1 text-sm leading-relaxed">
              {items.map((item, j) => (
                <li key={j} className="whitespace-pre-wrap">
                  {renderInline(item.slice(2).trim())}
                </li>
              ))}
            </ul>
          );
        }

        // Code block
        if (trimmed.startsWith("```") && trimmed.endsWith("```")) {
          const code = trimmed.replace(/^```\w*\n/, "").replace(/\n```$/, "");
          return (
            <pre key={i} className="bg-surface border border-border rounded-xl p-4 font-mono text-xs overflow-x-auto">
              <code>{code}</code>
            </pre>
          );
        }

        return (
          <p key={i} className="whitespace-pre-wrap">
            {renderInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(text: string) {
  // Code spans
  const parts = text.split(/(`[^`]+`)/);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code key={i} className="bg-muted/20 rounded px-1 py-0.5 font-mono text-xs">
              {part.slice(1, -1)}
            </code>
          );
        }
        // Bold
        const boldParts = part.split(/(\*\*[^*]+\*\*)/);
        return (
          <span key={i}>
            {boldParts.map((bp, j) => {
              if (bp.startsWith("**") && bp.endsWith("**") && bp.length > 4) {
                return <strong key={j}>{bp.slice(2, -2)}</strong>;
              }
              const italicParts = bp.split(/(\*[^*]+\*)/);
              return (
                <span key={j}>
                  {italicParts.map((ip, k) => {
                    if (ip.startsWith("*") && ip.endsWith("*") && ip.length > 2) {
                      return <em key={k}>{ip.slice(1, -1)}</em>;
                    }
                    const linkParts = ip.split(/(\[[^\]]+\]\([^)]+\))/);
                    return (
                      <span key={k}>
                        {linkParts.map((lp, l) => {
                          const match = lp.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
                          if (match) {
                            return (
                              <a
                                key={l}
                                href={match[2]}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-accent underline underline-offset-2 hover:text-accent/80"
                              >
                                {match[1]}
                              </a>
                            );
                          }
                          return lp;
                        })}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Message bubble                                                    */
/* ------------------------------------------------------------------ */
function MessageBubble({ message }: { message: ChatMessage }) {
  const [copied, setCopied] = useState(false);
  const [showCopy, setShowCopy] = useState(false);

  const hoverRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const h = hoverRef.current;
    if (!h) return;
    const onEnter = () => setShowCopy(true);
    const onLeave = () => setShowCopy(false);
    h.addEventListener("mouseenter", onEnter);
    h.addEventListener("mouseleave", onLeave);
    return () => {
      h.removeEventListener("mouseenter", onEnter);
      h.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const copy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const isAssistant = message.role === "assistant";
  const isStreaming = message.status === "streaming";

  return (
    <div
      ref={hoverRef}
      className={cn(
        "flex gap-3",
        isAssistant ? "flex-row" : "flex-row-reverse",
        "mb-4"
      )}
    >
      {isAssistant ? (
        <div className="relative z-0">
          <Sparkles className="size-4 rounded-full bg-accent p-0.5 text-accent-foreground shrink-0" />
        </div>
      ) : (
        <div className="relative z-0">
          <div className="size-4 rounded-full bg-muted p-0.5 text-muted-foreground shrink-0 flex items-center justify-center">
            <MessageCircle className="size-2.5" />
          </div>
        </div>
      )}

      <div className="flex-1 max-w-[90%]">
        {isAssistant && showCopy && message.content && message.status !== "error" && (
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? "Copied" : "Copy message"}
            className="absolute -top-3 right-2 z-10 opacity-0 transition-opacity group-hover:opacity-100 size-7 rounded-full bg-surface/90 backdrop-blur border border-border text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <Copy className="size-3.5" aria-hidden />
          </button>
        )}

        <div
          className={cn(
            "rounded-2xl px-4 py-3 inline-block text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm border",
            isAssistant
              ? "bg-surface-glass border-border text-foreground backdrop-blur"
              : "bg-accent text-accent-foreground"
          )}
        >
          {message.error ? (
            <div className="text-xs font-mono text-muted">
              {message.error.message}
            </div>
          ) : (
            <MarkdownRenderer text={message.content} />
          )}
          {isStreaming && (
            <span className="animate-pulse font-mono text-xs ml-0.5">…</span>
          )}
        </div>

        {isAssistant && message.status === "done" && message.references && message.references.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {toSourceChips(
              message.references.map((r: ChatReference) => r.source)
            ).map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  if (chip.sectionId) {
                    const el = document.getElementById(chip.sectionId);
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="flex items-center gap-1.5 rounded-full border border-border bg-background/50 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-muted hover:border-accent/50 hover:text-accent transition-colors"
                aria-label={`Read more about ${chip.label}`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Typing indicator                                                  */
/* ------------------------------------------------------------------ */
function TypingIndicator() {
  return (
    <div className="flex gap-3 mb-4">
      <div className="relative z-0">
        <Sparkles className="size-4 rounded-full bg-accent p-0.5 text-accent-foreground shrink-0" />
      </div>
      <div className="flex-1">
        <div className="bg-surface-glass border border-border rounded-2xl px-4 py-3 backdrop-blur w-24">
          <div className="flex gap-1.5 py-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-muted animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Suggested question chips                                          */
/* ------------------------------------------------------------------ */
function SuggestionChips({
  questions,
  onSelect,
}: {
  questions: readonly string[];
  onSelect: (q: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {questions.map((q, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(q)}
          aria-label={q}
          className="flex items-center gap-2 rounded-full border border-border bg-background/40 px-3 py-2 text-[12px] font-mono text-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors group"
        >
          <ArrowRight className="size-3 group-hover:translate-x-1 transition-transform" aria-hidden />
          {q}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Follow-up suggestion chips                                        */
/* ------------------------------------------------------------------ */
function FollowUpChips({
  suggestions,
  onSelect,
}: {
  suggestions: readonly string[];
  onSelect: (q: string) => void;
}) {
  if (!suggestions || suggestions.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      <span className="text-[10px] font-mono uppercase tracking-wider text-muted mb-1 block">
        You might also ask
      </span>
      {suggestions.map((q, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect(q)}
          className="flex items-center gap-1.5 rounded-full border border-border bg-background/40 px-2.5 py-1 text-[11px] font-mono text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main chat panel                                                   */
/* ------------------------------------------------------------------ */
function ChatPanel({
  isOpen,
  isMinimized,
  onClose,
  onMinimizeToggle,
}: {
  isOpen: boolean;
  isMinimized: boolean;
  onClose: () => void;
  onMinimizeToggle: () => void;
}) {
  const {
    messages,
    isStreaming,
    isWaking,
    error,
    sendMessage,
    stopGeneration,
    clearChat,
    isConfigured,
  } = useChat();

  const [inputValue, setInputValue] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrolledRef = useRef(false);

  const assistantMsg = messages.findLast((m) => m.role === "assistant");
  const followUps = assistantMsg?.suggestions ?? [];

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (!scrolledRef.current) {
      scrolledRef.current = true;
      return;
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isStreaming]);

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);

  const handleSend = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const text = inputValue.trim();
      if (!text || isStreaming) return;
      void sendMessage(text);
      setInputValue("");
      setSuggestionsOpen(false);
    },
    [inputValue, isStreaming, sendMessage]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend(e as unknown as React.FormEvent);
      }
      if (e.key === "Escape") {
        onClose();
      }
    },
    [handleSend, onClose]
  );

  const handleSuggestion = useCallback(
    (q: string) => {
      setInputValue(q);
      setSuggestionsOpen(false);
      void sendMessage(q);
    },
    [sendMessage]
  );

  if (!isOpen) return null;

  // Minimized state: just a small header strip
  if (isMinimized) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        ref={panelRef}
        className={cn(
          "fixed bottom-24 right-4 z-[60] flex w-[320px] flex-col gap-2 rounded-2xl border border-border bg-surface-glass p-3 backdrop-blur-xl shadow-xl",
          "transition-all duration-300"
        )}
      >
        <div className="flex items-center justify-between cursor-pointer" onClick={onMinimizeToggle}>
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-accent" />
            <span className="font-mono text-xs uppercase tracking-wider text-foreground">
              Assistant
            </span>
          </div>
          <Minus className="size-4 text-muted" />
        </div>
        {error && (
          <div className="text-[11px] font-mono text-red-400/90 leading-relaxed">{error}</div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 20 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      ref={panelRef}
      className={cn(
        "fixed right-4 bottom-4 z-[60] flex flex-col",
        "transition-all duration-300",
        // Desktop: side panel
        "w-[400px] h-[600px] rounded-3xl border border-border bg-surface-glass p-0 backdrop-blur-xl shadow-2xl",
        // Mobile: bottom sheet-ish (we override via tailwind arbitrary below)
        "md:w-[400px] md:h-[600px] md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-3xl md:border md:shadow-2xl"
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-surface/60 backdrop-blur rounded-t-3xl">
        <div className="flex items-center gap-2.5">
          <Sparkles className="size-4 text-accent" />
          <div>
            <h3 className="font-display text-sm leading-tight text-foreground">Portfolio Assistant</h3>
            <span className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" aria-hidden />
              Online
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearChat}
            aria-label="Clear chat"
            className="rounded-full p-1.5 text-muted hover:bg-accent/10 hover:text-accent transition-colors"
          >
            <Trash2 className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onMinimizeToggle}
            aria-label="Minimize chat"
            className="rounded-full p-1.5 text-muted hover:bg-accent/10 hover:text-accent transition-colors"
          >
            <Minus className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="rounded-full p-1.5 text-muted hover:bg-accent/10 hover:text-accent transition-colors"
          >
            <X className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-5 pb-1 scroll-smooth">
        {!isConfigured && (
          <div className="bg-surface border border-border rounded-xl p-4 text-[12px] font-mono text-muted mb-4">
            The chat assistant is not configured yet. Set `NEXT_PUBLIC_API_URL` to enable it.
          </div>
        )}
        {messages.length === 0 && suggestionsOpen && (
          <div className="flex flex-col items-center justify-center h-full text-center pt-10">
            <div className="bg-surface/50 border border-border rounded-2xl p-6 mb-6">
              <p className="text-sm text-foreground mb-3">{WELCOME_MESSAGE}</p>
              <SuggestionChips
                questions={[
                  "What projects has he built?",
                  "What's his tech stack?",
                  "Experience with AI/RAG?",
                  "How can I contact him?",
                ]}
                onSelect={handleSuggestion}
              />
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className="w-full">
            {m.role === "user" ? (
              <MessageBubble message={m} />
            ) : (
              <>
                {m.status === "streaming" && <TypingIndicator />}
                <MessageBubble message={m} />
                {m.status === "done" && m.suggestions && m.suggestions.length > 0 && (
                  <FollowUpChips suggestions={m.suggestions} onSelect={handleSuggestion} />
                )}
              </>
            )}
          </div>
        ))}
        {isStreaming && !messages.some((m) => m.role === "assistant" && m.status === "streaming") && (
          <TypingIndicator />
        )}
        {isWaking && (
          <div className="flex gap-3 mb-4">
            <div className="relative z-0">
              <Sparkles className="size-4 rounded-full bg-accent p-0.5 text-accent-foreground shrink-0 animate-pulse" />
            </div>
            <div className="flex-1">
              <div className="bg-surface-glass border border-border rounded-2xl px-4 py-3 backdrop-blur w-40">
                <p className="text-xs font-mono text-muted">Waking up the assistant…</p>
              </div>
            </div>
          </div>
        )}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-[12px] font-mono text-red-400 mb-4">
            {error}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form onSubmit={handleSend} className="border-t border-border p-4 bg-surface/60 backdrop-blur rounded-b-3xl">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message…"
            rows={1}
            maxLength={500}
            className="flex-1 resize-none bg-transparent border-none outline-none px-2 py-2 text-sm text-foreground placeholder:text-muted"
            autoFocus
            disabled={isStreaming || !isConfigured}
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={stopGeneration}
              aria-label="Stop generation"
              className="rounded-full p-1.5 bg-accent text-accent-foreground hover:bg-accent/90 transition-colors"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!inputValue.trim() || isStreaming || !isConfigured}
              className="rounded-full p-1.5 bg-accent text-accent-foreground disabled:opacity-50 disabled:pointer-events-none hover:bg-accent/90 transition-colors"
            >
              <ArrowRight className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
      </form>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Floating button                                                   */
/* ------------------------------------------------------------------ */
function FloatingButton({ onOpen }: { onOpen: () => void }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="fixed right-6 bottom-6 z-[60]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Pulse ring */}
      <motion.div
        className="absolute inset-0 rounded-full border border-accent/40"
        animate={{
          scale: hovered ? 1.4 : 1,
          opacity: hovered ? 0 : 0.6,
        }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute inset-0 rounded-full border border-accent/20"
        animate={{
          scale: hovered ? 1.6 : 1,
          opacity: hovered ? 0 : 0.4,
        }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "linear", delay: 0.5 }}
      />
      <button
        type="button"
        onClick={onOpen}
        aria-label="Ask AI about me"
        className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-glow hover:scale-105 transition-transform duration-200"
      >
        <Sparkles className="size-5" aria-hidden />
      </button>
      {hovered && (
        <div className="absolute bottom-[120%] right-1/2 mb-2 translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-accent-foreground shadow-lg opacity-0 animate-in fade-in slide-in-from-bottom-2 duration-200">
          Ask AI about me
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  ChatWidget — mounts the panel + button, registers openChat        */
/* ------------------------------------------------------------------ */
export function ChatWidget() {
  const { setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Register with the global openChat() event system
  useEffect(() => {
    const unsubscribe = onOpenChat(() => {
      setIsOpen(true);
      setIsMinimized(false);
    });
    return unsubscribe;
  }, []);

  // Expose openChat globally so AI Projects section can trigger it
  useEffect(() => {
    (window as any).openChat = () => {
      setIsOpen(true);
      setIsMinimized(false);
      return true;
    };
  }, []);

  const toggleOpen = useCallback(() => {
    setIsOpen((prev) => !prev);
    if (!isMinimized) setIsMinimized(false);
  }, [isMinimized]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleMinimizeToggle = useCallback(() => {
    setIsMinimized((prev) => !prev);
  }, []);

  // Escape key closes the panel
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  // No page scroll lock — panel overlays, body keeps scrolling.
  // Mobile keyboard: textarea is at bottom of panel; use `resize-none` and rows so it stays usable.

  return (
    <>
      <FloatingButton onOpen={toggleOpen} />
      <ChatPanel
        isOpen={isOpen}
        isMinimized={isOpen && isMinimized}
        onClose={handleClose}
        onMinimizeToggle={handleMinimizeToggle}
      />
    </>
  );
}
