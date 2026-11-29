"use client";

import { motion, type Variants } from "framer-motion";
import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { DURATION, EASE, STAGGER, VIEWPORT } from "@/lib/motion";

export type SplitBy = "chars" | "words" | "lines";

/** One piece of text; `em` pieces render in the italic accent style. */
export interface SplitSegment {
  text: string;
  em?: boolean;
}

interface SplitTextProps {
  /** Plain text, or segments when part of it is emphasised. For `lines`, separate lines with "\n". */
  text: string | readonly SplitSegment[];
  by?: SplitBy;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  id?: string;
  className?: string;
  /** Seconds before the first piece moves. */
  delay?: number;
  /** Start when scrolled into view (default) or when `play` turns true. */
  trigger?: "view" | "manual";
  play?: boolean;
}

const MASK = "-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-top";

function Piece({ children, em }: { children: ReactNode; em?: boolean }) {
  return em ? <em className="text-accent italic">{children}</em> : <>{children}</>;
}

/**
 * Masked text reveal: each char, word or line slides up out of its own clip box.
 * Screen readers get the full text once (sr-only); the animated copy is aria-hidden. Only transforms
 * move (no layout shift). Reduced motion: MotionConfig makes the slide instant.
 */
export function SplitText({
  text,
  by = "words",
  as: Tag = "span",
  id,
  className,
  delay = 0,
  trigger = "view",
  play = true,
}: SplitTextProps) {
  const segments: readonly SplitSegment[] = typeof text === "string" ? [{ text }] : text;
  const label = segments
    .map((s) => s.text)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const stagger = STAGGER[by];

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const item: Variants = {
    hidden: { y: "115%" },
    show: { y: 0, transition: { duration: DURATION.slow, ease: EASE } },
  };

  const animateProps =
    trigger === "view"
      ? { whileInView: "show", viewport: VIEWPORT }
      : { animate: play ? "show" : "hidden" };

  const mask = (key: string, content: ReactNode, extra?: string) => (
    <span key={key} className={cn(MASK, extra)}>
      <motion.span variants={item} className="inline-block will-change-transform">
        {content}
      </motion.span>
    </span>
  );

  let body: ReactNode;
  if (by === "lines") {
    // Each "\n"-separated line is one block.
    const lines: SplitSegment[][] = [[]];
    for (const seg of segments) {
      seg.text.split("\n").forEach((part, i) => {
        if (i > 0) lines.push([]);
        if (part) lines[lines.length - 1].push({ text: part, em: seg.em });
      });
    }
    body = lines.map((line, i) =>
      mask(
        `l${i}`,
        line.map((s, j) => (
          <Piece key={j} em={s.em}>
            {s.text}
          </Piece>
        )),
        "block",
      ),
    );
  } else {
    const words = segments.flatMap((seg) =>
      seg.text
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => ({ text: w, em: seg.em })),
    );
    body = words.map((word, wi) => (
      <Fragment key={wi}>
        {by === "words" ? (
          mask(`w${wi}`, <Piece em={word.em}>{word.text}</Piece>)
        ) : (
          // Chars: keep each word unbreakable so lines wrap between words only.
          <span className="inline-block whitespace-nowrap">
            {[...word.text].map((ch, ci) =>
              mask(`c${wi}-${ci}`, <Piece em={word.em}>{ch}</Piece>),
            )}
          </span>
        )}
        {wi < words.length - 1 ? " " : null}
      </Fragment>
    ));
  }

  const MotionTag = motion[Tag];
  return (
    <MotionTag
      id={id}
      className={className}
      variants={container}
      initial="hidden"
      {...animateProps}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden>{body}</span>
    </MotionTag>
  );
}
