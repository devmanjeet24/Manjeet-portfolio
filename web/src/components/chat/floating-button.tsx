"use client";

import { motion } from "framer-motion";
import { BotMessageSquare, X } from "lucide-react";
import { useState } from "react";
import { useChatButtonHidden } from "@/hooks/use-chat-button-hidden";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/cn";

export function FloatingButton({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduceMotion = usePrefersReducedMotion();
  // Out of the way while reading down the page; keyboard focus always brings it back.
  const tucked = useChatButtonHidden() && !open && !focused;
  const showTip = (hovered || focused) && !open;

  return (
    <div
      className={cn(
        "[html[data-menu-open]_&]:hidden",
        "fixed right-4 bottom-4 z-[60] transition-[translate,opacity] duration-300 ease-out sm:right-6 sm:bottom-6",
        tucked && "pointer-events-none translate-y-24 opacity-0",
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {!reduceMotion && !open ? (
        <>
          <span className="chat-pulse-ring border-accent/35 absolute inset-0 rounded-full border" />
          <span className="chat-pulse-ring chat-pulse-ring-delay border-accent/20 absolute inset-0 rounded-full border" />
        </>
      ) : null}

      <motion.button
        type="button"
        onClick={onToggle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-label={open ? "Close chat" : "Ask AI about me"}
        aria-expanded={open}
        aria-controls="portfolio-chat-panel"
        whileTap={reduceMotion ? undefined : { scale: 0.94 }}
        className={cn(
          "relative z-10 flex size-14 items-center justify-center rounded-full transition-colors duration-300",
          "border-border-strong shadow-glow border",
          open
            ? "bg-foreground text-background hover:bg-accent hover:text-accent-foreground"
            : "bg-accent text-accent-foreground hover:brightness-110",
        )}
      >
        {open ? (
          <X className="size-5" aria-hidden />
        ) : (
          <BotMessageSquare className="size-6" strokeWidth={1.75} aria-hidden />
        )}
      </motion.button>

      {/* Tooltip: to the left of the button, on one line. */}
      <div
        role="tooltip"
        className={cn(
          "pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2",
          "border-border bg-surface flex items-center gap-2 rounded-full border px-3.5 py-2 whitespace-nowrap",
          "text-foreground font-mono text-xs tracking-[0.16em] uppercase shadow-lg shadow-black/20",
          "transition-[opacity,translate] duration-200",
          showTip ? "translate-x-0 opacity-100" : "translate-x-1 opacity-0",
        )}
      >
        <span aria-hidden className="bg-accent size-1.5 rounded-full" />
        Ask AI about me
      </div>
    </div>
  );
}
