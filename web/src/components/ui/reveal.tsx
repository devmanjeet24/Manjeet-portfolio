"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { DURATION, EASE, REVEAL_DISTANCE, VIEWPORT } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds. */
  delay?: number;
  /** Travel distance in px (0 = fade only). */
  y?: number;
}

/**
 * Fades and slides its content up once, when it scrolls into view.
 * Reduced motion: MotionConfig (reducedMotion="user") drops the slide; only the fade remains.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = REVEAL_DISTANCE,
}: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: DURATION.slow, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}
