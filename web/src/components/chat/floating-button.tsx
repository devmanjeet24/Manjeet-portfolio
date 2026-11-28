"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/cn";

/** Custom mark: chat orb with a soft AI node — replaces the old sparkle icon. */
function AssistantMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M7.5 16.5 5 19v-3.2A6.8 6.8 0 0 1 5 14a7 7 0 1 1 12.8 3.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.2" cy="12" r="0.9" fill="currentColor" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" />
      <circle cx="14.8" cy="12" r="0.9" fill="currentColor" />
      <path
        d="M16.8 7.2 18 5.5l1.2 1.7"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FloatingButton({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const reduceMotion = usePrefersReducedMotion();
  const showTip = hovered && !open;

  return (
    <div
      className="fixed right-4 bottom-4 z-[60] sm:right-6 sm:bottom-6"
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
        aria-label={open ? "Close chat" : "Ask AI about me"}
        aria-expanded={open}
        aria-controls="portfolio-chat-panel"
        whileTap={reduceMotion ? undefined : { scale: 0.94 }}
        className={cn(
          "relative z-10 flex size-14 items-center justify-center rounded-full transition-colors duration-300",
          "border border-border-strong shadow-glow",
          open
            ? "bg-foreground text-background hover:bg-accent hover:text-accent-foreground"
            : "bg-accent text-accent-foreground hover:brightness-110",
        )}
      >
        {open ? (
          <X className="size-5" aria-hidden />
        ) : (
          <AssistantMark className="size-6" />
        )}
      </motion.button>

      <div
        role="tooltip"
        className={cn(
          "pointer-events-none absolute right-0 bottom-[calc(100%+10px)]",
          "rounded-full border border-border bg-surface px-3 py-1.5",
          "font-mono text-[10px] tracking-[0.14em] text-foreground uppercase",
          "shadow-lg transition-opacity duration-200",
          showTip ? "opacity-100" : "opacity-0",
        )}
      >
        Ask AI about me
      </div>
    </div>
  );
}
