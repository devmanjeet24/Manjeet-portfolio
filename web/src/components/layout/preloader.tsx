"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { SplitText } from "@/components/ui/split-text";
import { profile } from "@/data/profile";
import {
  markIntroDone,
  onPortraitReady,
  preloaderWillShow,
  PRELOADER_SEEN_KEY,
} from "@/lib/intro";
import { DURATION, EASE } from "@/lib/motion";
import { useSmoothScroll } from "./smooth-scroll-provider";

/** Never shorter than this (no flash on fast loads)… */
const MIN_MS = 1400;
/** …and never longer, even if the portrait is slow or WebGL is missing. */
const MAX_MS = 2500;

type Phase = "loading" | "exit" | "gone";

/**
 * First-visit intro for the home page: the name rises letter by letter, a counter runs 0 → 100
 * while the particle portrait gets ready, then the curtain slides up and the hero intro starts.
 * Shown once per browser session; skipped with reduced motion (decided before first paint by
 * PRELOADER_INLINE_SCRIPT, so it never flashes) and hidden without JavaScript.
 */
export function Preloader() {
  const [phase, setPhase] = useState<Phase>("loading");
  const { stop, start } = useSmoothScroll();
  const count = useMotionValue(0);
  const counter = useTransform(count, (v) => String(Math.round(v)).padStart(3, "0"));
  const bar = useTransform(count, (v) => v / 100);
  /** Gives page scroll back. Idempotent; called when the curtain is up (or on unmount). */
  const releaseRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!preloaderWillShow()) {
      markIntroDone();
      // Nothing to show: unmount (the inline script already hid it before paint).
      const id = requestAnimationFrame(() => setPhase("gone"));
      return () => cancelAnimationFrame(id);
    }

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    // Lenis is created in the provider's effect, which runs after this one: stop it next frame.
    const stopFrame = requestAnimationFrame(stop);
    let released = false;
    releaseRef.current = () => {
      if (released) return;
      released = true;
      cancelAnimationFrame(stopFrame);
      html.style.overflow = previousOverflow;
      start();
    };

    const startedAt = performance.now();
    // Climb toward 90 while waiting; the last stretch runs once the portrait is ready.
    const climb = animate(count, 90, {
      duration: MAX_MS / 1000,
      ease: [0.1, 0.6, 0.3, 1],
    });
    let finishing = false;
    let finishTimer = 0;

    const finish = () => {
      if (finishing) return;
      finishing = true;
      const wait = Math.max(0, MIN_MS - (performance.now() - startedAt));
      finishTimer = window.setTimeout(() => {
        climb.stop();
        void animate(count, 100, { duration: 0.45, ease: EASE }).then(() =>
          setPhase("exit"),
        );
      }, wait);
    };

    const unsubscribe = onPortraitReady(finish);
    const capTimer = window.setTimeout(finish, MAX_MS);

    return () => {
      unsubscribe();
      climb.stop();
      window.clearTimeout(capTimer);
      window.clearTimeout(finishTimer);
      releaseRef.current();
    };
  }, [count, start, stop]);

  if (phase === "gone") return null;

  return (
    <motion.div
      aria-hidden
      className="preloader bg-background fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden px-6 py-8 md:px-10"
      initial={false}
      animate={phase === "exit" ? { y: "-100%" } : { y: 0 }}
      transition={{ duration: DURATION.slower, ease: [0.76, 0, 0.24, 1] }}
      onAnimationStart={() => {
        if (phase !== "exit") return;
        try {
          sessionStorage.setItem(PRELOADER_SEEN_KEY, "1");
        } catch {
          // Storage blocked: the preloader just plays again next time.
        }
        markIntroDone();
      }}
      onAnimationComplete={() => {
        if (phase !== "exit") return;
        document.documentElement.dataset.preloader = "skip";
        releaseRef.current();
        setPhase("gone");
      }}
    >
      <div className="text-muted flex justify-between font-mono text-[11px] tracking-[0.22em] uppercase">
        <span>Portfolio</span>
        <span className="hidden sm:inline">{profile.heroRoleLine}</span>
      </div>

      <motion.div
        className="flex justify-center"
        animate={phase === "exit" ? { opacity: 0, y: -40 } : { opacity: 1, y: 0 }}
        transition={{ duration: DURATION.base, ease: EASE }}
      >
        <SplitText
          as="p"
          by="chars"
          trigger="manual"
          play
          delay={0.15}
          text={[
            { text: profile.name.split(" ").slice(0, -1).join(" ") },
            { text: profile.name.split(" ").slice(-1).join(""), em: true },
          ]}
          className="font-display text-center text-[clamp(2.75rem,9vw,7rem)] leading-none tracking-tight"
        />
      </motion.div>

      <div className="space-y-3">
        <div className="text-muted flex items-end justify-between font-mono text-[11px] tracking-[0.22em] uppercase">
          <span>Loading</span>
          <motion.span className="text-foreground text-2xl tracking-[0.1em] tabular-nums md:text-3xl">
            {counter}
          </motion.span>
        </div>
        <div className="bg-border h-px w-full overflow-hidden">
          <motion.div className="bg-accent h-full origin-left" style={{ scaleX: bar }} />
        </div>
      </div>
    </motion.div>
  );
}
