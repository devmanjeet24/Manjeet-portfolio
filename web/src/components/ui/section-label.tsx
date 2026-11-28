"use client";

import { motion } from "framer-motion";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";
import { DURATION, EASE, VIEWPORT } from "@/lib/motion";

type SectionLabelProps = {
  /** e.g. "02" */
  index?: string;
} & Omit<
  ComponentPropsWithoutRef<"p">,
  "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"
>;

/** One odometer column: rolls from 0 up to `digit`. */
function Digit({ digit, delay }: { digit: number; delay: number }) {
  return (
    <span className="inline-block h-[1em] overflow-hidden align-top leading-none">
      <motion.span
        className="flex flex-col"
        variants={{
          hidden: { y: "0em" },
          show: {
            y: `-${digit}em`,
            transition: { duration: DURATION.slow, ease: EASE, delay },
          },
        }}
      >
        {Array.from({ length: digit + 1 }, (_, n) => (
          <span key={n} className="block h-[1em] leading-none">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

/**
 * Mono section label, "02 / ABOUT". On first view the number rolls up like a counter, the
 * slash draws in and the name rises from a mask. Screen readers get the plain text.
 */
export function SectionLabel({
  index,
  className,
  children,
  ...props
}: SectionLabelProps) {
  const digits =
    index
      ?.split("")
      .map(Number)
      .filter((d) => !Number.isNaN(d)) ?? [];

  return (
    <motion.p
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      className={cn(
        "text-muted flex items-center font-mono text-[11px] leading-none tracking-[0.22em] uppercase",
        className,
      )}
      {...props}
    >
      <span className="sr-only">
        {index ? `${index} / ` : ""}
        {children}
      </span>
      <span aria-hidden className="flex items-center">
        {index ? (
          <>
            <span className="text-accent flex tabular-nums">
              {digits.map((d, i) => (
                <Digit key={i} digit={d} delay={i * 0.08} />
              ))}
            </span>
            <motion.span
              className="bg-border-strong mx-2.5 inline-block h-px w-4 origin-left"
              variants={{
                hidden: { scaleX: 0 },
                show: {
                  scaleX: 1,
                  transition: { duration: DURATION.base, ease: EASE, delay: 0.25 },
                },
              }}
            />
          </>
        ) : null}
        <span className="inline-block overflow-hidden pb-px">
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: "110%" },
              show: {
                y: 0,
                transition: { duration: DURATION.slow, ease: EASE, delay: 0.3 },
              },
            }}
          >
            {children}
          </motion.span>
        </span>
      </span>
    </motion.p>
  );
}
