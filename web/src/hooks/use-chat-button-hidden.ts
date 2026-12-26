"use client";

import { useEffect, useState } from "react";

/** Close enough to the end of the page to count as "at the footer". */
const BOTTOM_ZONE = 24;

/**
 * True while the visitor scrolls down, so the floating chat button does not sit on what they
 * are reading. It returns on any scroll up, near the top, and at the footer (which keeps
 * space free for it).
 */
export function useChatButtonHidden(showAbove = 160): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;

    const update = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      const atBottom =
        y + window.innerHeight >= document.documentElement.scrollHeight - BOTTOM_ZONE;
      if (y <= showAbove || atBottom || delta < -4) setHidden(false);
      else if (delta > 0) setHidden(true);
    };

    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [showAbove]);

  return hidden;
}
