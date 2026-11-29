"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Check, Copy, Minus, Sparkles, Square, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { useVisualViewportSheet } from "@/hooks/use-visual-viewport";
import { WELCOME_QUESTIONS } from "@/lib/chat-config";
import { toSourceChips } from "@/lib/chat-sources";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import type { ChatMessage } from "@/lib/chat-types";
import { ChatMarkdown } from "./markdown";
import type { UseChatReturn } from "./useChat";

const WELCOME =
  "Ask about projects, stack, AI/RAG work, or how to get in touch. Answers come from this portfolio.";

function AssistantGlyph({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "bg-accent/15 text-accent ring-accent/25 flex size-7 shrink-0 items-center justify-center rounded-full ring-1",
        className,
      )}
      aria-hidden
    >
      <Sparkles className="size-3.5" strokeWidth={1.75} />
    </span>
  );
}

/** Small round icon button for the panel header. */
function HeaderButton({
  label,
  onClick,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "text-muted hover:text-foreground hover:bg-foreground/[0.07] inline-flex size-8 items-center justify-center rounded-full transition-colors",
        className,
      )}
    >
      {children}
    </button>
  );
}

function MessageBubble({
  message,
  onAsk,
}: {
  message: ChatMessage;
  onAsk: (q: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const streaming = message.status === "streaming";
  const emptyStream = streaming && !message.content;

  const copy = async () => {
    if (!message.content) return;
    const ok = await copyToClipboard(message.content);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  if (emptyStream) return null;
  // Stopped before the first word: show only the "Stopped" note, not an empty bubble.
  const emptyReply = !isUser && !message.content && !message.error;

  return (
    <div className={cn("flex gap-2.5", isUser ? "justify-end" : "justify-start")}>
      {!isUser ? <AssistantGlyph className="mt-0.5" /> : null}
      <div className={cn("max-w-[88%] space-y-2", isUser && "items-end")}>
        <div
          hidden={emptyReply}
          className={cn(
            "group relative rounded-2xl px-3.5 py-2.5",
            isUser
              ? "bg-foreground text-background rounded-br-md"
              : "border-border bg-background/70 text-foreground rounded-bl-md border",
          )}
        >
          {message.error ? (
            <p className="font-mono text-[12px] leading-relaxed opacity-90">
              {message.error.message}
            </p>
          ) : isUser ? (
            <p className="text-[13px] leading-relaxed whitespace-pre-wrap md:text-sm">
              {message.content}
            </p>
          ) : (
            <>
              <ChatMarkdown text={message.content} />
              {streaming ? (
                <span
                  className="bg-accent ml-0.5 inline-block h-3 w-1.5 animate-pulse align-middle"
                  aria-hidden
                />
              ) : null}
            </>
          )}

          {!isUser && message.content && message.status !== "error" ? (
            <button
              type="button"
              onClick={() => void copy()}
              aria-label={copied ? "Copied" : "Copy message"}
              className={cn(
                "border-border bg-surface text-muted absolute -top-2 -right-2 rounded-full border p-1.5",
                "opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100",
                // Touch screens have no hover: keep the button visible there.
                "[@media(hover:none)]:opacity-100",
                "hover:text-foreground",
              )}
            >
              {copied ? (
                <Check className="size-3" aria-hidden />
              ) : (
                <Copy className="size-3" aria-hidden />
              )}
            </button>
          ) : null}
        </div>

        {!isUser && message.status === "stopped" ? (
          <p className="text-muted pl-0.5 font-mono text-xs tracking-[0.14em] uppercase">
            Stopped
          </p>
        ) : null}

        {!isUser &&
        message.status === "done" &&
        message.references &&
        message.references.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pl-0.5">
            {toSourceChips(message.references.map((r) => r.source)).map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => {
                  if (!chip.sectionId) return;
                  document
                    .getElementById(chip.sectionId)
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="border-border text-muted hover:border-accent hover:text-accent rounded-full border px-2 py-0.5 font-mono text-xs tracking-[0.12em] uppercase transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>
        ) : null}

        {!isUser &&
        message.status === "done" &&
        message.suggestions &&
        message.suggestions.length > 0 ? (
          <div className="space-y-1.5 pt-1">
            <p className="text-muted font-mono text-xs tracking-[0.14em] uppercase">
              Follow up
            </p>
            <div className="flex flex-wrap gap-1.5">
              {message.suggestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onAsk(q)}
                  className="border-border hover:border-accent hover:text-accent rounded-full border px-2.5 py-1 text-left text-xs transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function TypingRow() {
  return (
    <div className="flex gap-2.5" aria-hidden>
      <AssistantGlyph />
      <div className="border-border bg-background/70 flex items-center gap-1.5 rounded-2xl rounded-bl-md border px-3.5 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="bg-muted h-1.5 w-1.5 animate-bounce rounded-full"
            style={{ animationDelay: `${i * 120}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

export function ChatPanel({
  open,
  minimized,
  onClose,
  onMinimizeToggle,
  chat,
}: {
  open: boolean;
  minimized: boolean;
  onClose: () => void;
  onMinimizeToggle: () => void;
  chat: UseChatReturn;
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
  } = chat;

  const [input, setInput] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  const active = open && !minimized;
  useFocusTrap(panelRef, active);
  useVisualViewportSheet(panelRef, active);

  useEffect(() => {
    if (!active) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, isStreaming, isWaking, active, reduceMotion]);

  const ask = useCallback(
    (text: string) => {
      if (!text.trim() || isStreaming) return;
      setInput("");
      void sendMessage(text);
    },
    [isStreaming, sendMessage],
  );

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    ask(input);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      ask(input);
    }
  };

  const showTyping =
    isStreaming &&
    messages.some(
      (m) => m.role === "assistant" && m.status === "streaming" && !m.content,
    );

  const spring = reduceMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 380, damping: 32 };

  return (
    <AnimatePresence>
      {open && minimized ? (
        <motion.button
          key="chat-mini"
          type="button"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 8 }}
          onClick={onMinimizeToggle}
          aria-label="Restore chat"
          aria-controls="portfolio-chat-panel"
          className={cn(
            "border-border bg-surface/95 fixed right-4 bottom-24 z-[60] flex w-[min(320px,calc(100vw-2rem))] items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-xl sm:right-6",
          )}
        >
          <span className="flex items-center gap-2">
            <AssistantGlyph />
            <span className="font-mono text-xs tracking-[0.14em] uppercase">
              Assistant
            </span>
          </span>
          <Minus className="text-muted size-4" aria-hidden />
        </motion.button>
      ) : null}

      {open && !minimized ? (
        <motion.section
          key="chat-panel"
          id="portfolio-chat-panel"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio AI assistant"
          initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
          transition={spring}
          className={cn(
            "border-border bg-surface/95 fixed z-[60] flex flex-col overflow-hidden border shadow-2xl backdrop-blur-xl",
            // Mobile: fullscreen bottom sheet
            "inset-x-0 bottom-0 h-[min(100dvh,100%)] rounded-t-3xl",
            // Desktop: 400×600 bottom-right side panel
            // (capped to the viewport so the header never goes off-screen on short laptop screens)
            "md:inset-auto md:right-6 md:bottom-24 md:h-[min(600px,calc(100dvh-8rem))] md:w-[400px] md:rounded-3xl",
          )}
        >
          <header className="border-border flex shrink-0 items-center justify-between gap-3 border-b px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <AssistantGlyph />
              <div className="min-w-0">
                <h2 className="font-display text-base leading-tight">
                  Portfolio Assistant
                </h2>
                <p className="text-muted flex items-center gap-1.5 font-mono text-xs tracking-[0.14em] uppercase">
                  <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
                  Online
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <HeaderButton label="Clear chat" onClick={clearChat}>
                <Trash2 className="size-4" aria-hidden />
              </HeaderButton>
              <HeaderButton
                label="Minimize chat"
                onClick={onMinimizeToggle}
                className="hidden sm:inline-flex"
              >
                <Minus className="size-4" aria-hidden />
              </HeaderButton>
              <HeaderButton label="Close chat" onClick={onClose}>
                <X className="size-4" aria-hidden />
              </HeaderButton>
            </div>
          </header>

          <div
            ref={listRef}
            // Tells Lenis (smooth scroll) to leave wheel/touch events here alone, so this list scrolls
            // instead of the page behind it.
            data-lenis-prevent
            className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
            aria-live="polite"
            aria-relevant="additions text"
            // While tokens stream in, screen readers wait and read the finished answer once.
            aria-busy={isStreaming}
          >
            {!isConfigured ? (
              <p className="border-border bg-background/50 rounded-2xl border px-3 py-3 font-mono text-xs leading-relaxed">
                The assistant is not configured yet. Set <code>NEXT_PUBLIC_API_URL</code>{" "}
                after the API is deployed.
              </p>
            ) : null}

            {messages.length === 0 ? (
              <div className="space-y-4 pt-2">
                <p className="text-muted text-sm leading-relaxed">{WELCOME}</p>
                <div className="flex flex-wrap gap-2">
                  {WELCOME_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={!isConfigured || isStreaming}
                      onClick={() => ask(q)}
                      className="border-border hover:border-accent hover:text-accent rounded-full border px-3 py-2 text-left text-[12px] transition-colors disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} onAsk={ask} />
            ))}

            {showTyping ? <TypingRow /> : null}

            {isWaking ? (
              <div className="flex gap-2.5" role="status">
                <AssistantGlyph className="animate-pulse" />
                <p className="border-border bg-background/70 text-muted rounded-2xl rounded-bl-md border px-3.5 py-2.5 font-mono text-xs">
                  Waking up the assistant…
                </p>
              </div>
            ) : null}

            {/* Errors of a reply are shown in its bubble; this box is for the rest (e.g. too long). */}
            {error && !messages.at(-1)?.error ? (
              <p
                role="alert"
                className="rounded-2xl border border-red-500/25 bg-red-500/10 px-3 py-2.5 font-mono text-xs text-red-400"
              >
                {error}
              </p>
            ) : null}
          </div>

          <form
            onSubmit={onSubmit}
            className="border-border bg-surface/80 shrink-0 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
            <div className="border-border bg-background/60 focus-within:border-accent/60 focus-within:ring-accent/15 flex items-end gap-2 rounded-2xl border px-2.5 py-2 transition-[border-color,box-shadow] focus-within:ring-4">
              <textarea
                ref={inputRef}
                data-chat-input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                maxLength={500}
                placeholder="Ask a question…"
                disabled={isStreaming || !isConfigured}
                aria-label="Message"
                className="max-h-28 min-h-[40px] flex-1 resize-none bg-transparent px-1.5 py-2 text-sm outline-none focus-visible:outline-none! disabled:opacity-50"
              />
              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopGeneration}
                  aria-label="Stop generation"
                  className="bg-foreground text-background mb-0.5 flex size-9 shrink-0 items-center justify-center rounded-full"
                >
                  <Square className="size-3 fill-current" aria-hidden />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim() || !isConfigured}
                  aria-label="Send message"
                  className="bg-accent text-accent-foreground mb-0.5 flex size-9 shrink-0 items-center justify-center rounded-full disabled:opacity-40"
                >
                  <ArrowUp className="size-4" aria-hidden />
                </button>
              )}
            </div>
          </form>
          <p className="text-muted bg-surface/80 px-4 pb-2 text-center text-xs leading-snug">
            Messages are stored to improve answers. Please do not share personal or
            sensitive details.
          </p>
        </motion.section>
      ) : null}
    </AnimatePresence>
  );
}
