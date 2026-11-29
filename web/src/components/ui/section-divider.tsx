"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { DURATION, EASE, VIEWPORT } from "@/lib/motion";

/**
 * Hairline at the top of a section that draws itself left to right when it scrolls into view.
 * Replaces a static `border-t`; the parent must be `relative`. Scale only, so no layout shift.
 *
 * The in-view check watches the untransformed outer span: a line at scaleX(0) has zero width,
 * so an observer on the line itself would never see it enter the viewport.
 */
export function SectionDivider({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden
      // Invisible 40vh-tall box: an instant jump (anchor link) that lands a little past the
      // line still counts as "in view". Only the 1px line inside is painted.
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 block h-[40vh]",
        className,
      )}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      <motion.span
        className="bg-border block h-px origin-left"
        variants={{
          hidden: { scaleX: 0 },
          show: {
            scaleX: 1,
            transition: { duration: DURATION.slower * 1.4, ease: EASE },
          },
        }}
      />
    </motion.span>
  );
}
