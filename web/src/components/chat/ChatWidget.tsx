"use client";

import { useCallback, useEffect, useState } from "react";
import { onOpenChat } from "@/lib/chat-events";
import { ChatPanel } from "./chat-panel";
import { FloatingButton } from "./floating-button";
import { useChat } from "./useChat";

/**
 * Floating portfolio assistant. Page scroll stays unlocked while open.
 * `openChat()` from `@/lib/chat-events` opens this panel (used by AI Projects).
 */
export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const chat = useChat();

  useEffect(() => {
    return onOpenChat(() => {
      setOpen(true);
      setMinimized(false);
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setMinimized(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const toggle = useCallback(() => {
    if (open && minimized) {
      setMinimized(false);
      return;
    }
    if (open) {
      setOpen(false);
      setMinimized(false);
      return;
    }
    setOpen(true);
    setMinimized(false);
  }, [open, minimized]);

  return (
    <>
      <FloatingButton open={open && !minimized} onToggle={toggle} />
      <ChatPanel
        open={open}
        minimized={minimized}
        onClose={() => {
          setOpen(false);
          setMinimized(false);
        }}
        onMinimizeToggle={() => setMinimized((v) => !v)}
        chat={chat}
      />
    </>
  );
}
