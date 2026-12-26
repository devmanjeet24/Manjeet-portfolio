"use client";

import { useMotionValue, type MotionValue } from "framer-motion";
import { useEffect, type RefObject } from "react";

/**
 * 0 -> 1 while a tall section scrolls through the viewport (its top reaches the
 * top of the screen at 0, its bottom reaches the bottom of the screen at 1).
 *
 * With `untilGone`, 1 is when the section has left the screen completely instead.
 *
 * A plain passive scroll listener, so the value stays correct after instant
 * jumps and while the section is off-screen (unlike element-tracking scroll
 * observers). Lenis drives the native scroll position, so it works with it.
 */
export function useSectionProgress(
  ref: RefObject<HTMLElement | null>,
  { untilGone = false }: { untilGone?: boolean } = {},
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const total = rect.height - (untilGone ? 0 : window.innerHeight);
      progress.set(total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, progress, untilGone]);

  return progress;
}
