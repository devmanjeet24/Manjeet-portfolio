"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

// lottie-web is large: it is only fetched when an animation file is actually set.
const Lottie = dynamic(() => import("lottie-react"), {
  ssr: false,
});

/** The avatar is cut off at the shoulders: fade the bottom edge into the page. */
const FADE_BOTTOM = {
  maskImage: "linear-gradient(to bottom, black 68%, transparent 100%)",
  WebkitMaskImage: "linear-gradient(to bottom, black 68%, transparent 100%)",
} as const;

interface StatementArtProps {
  /** Path to an illustrated avatar in /public/images. */
  avatar?: string;
  avatarAlt: string;
  /** Parsed Lottie JSON (read on the server from /public/animations/developer.json). */
  lottieData?: object;
}

/**
 * The picture beside the statement: an illustrated avatar that drifts a little as the page
 * scrolls, with a small looping Lottie animation resting on it. Either one can be left out.
 * Both are decorative (aria-hidden); the avatar stays still with reduced motion and the
 * animation is not played.
 */
export function StatementArt({ avatar, avatarAlt, lottieData }: StatementArtProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const tilt = useTransform(scrollYProgress, [0, 1], [-1.5, 1.5]);

  if (!avatar && !lottieData) return null;

  return (
    <div ref={ref} aria-hidden className="relative mx-auto w-full max-w-sm lg:max-w-none">
      <div className="bg-accent/10 absolute inset-6 rounded-full blur-3xl" />
      {avatar ? (
        <motion.div
          style={reduce ? undefined : { y, rotate: tilt }}
          className="relative aspect-square w-full"
        >
          <Image
            src={avatar}
            alt={avatarAlt}
            fill
            sizes="(min-width: 1024px) 28rem, 90vw"
            className="object-contain"
            style={FADE_BOTTOM}
          />
        </motion.div>
      ) : null}
      {lottieData ? (
        <div
          className={
            avatar
              ? "absolute -bottom-4 -left-2 w-2/5 max-w-[11rem]"
              : "relative mx-auto aspect-square w-full"
          }
        >
          <Lottie animationData={lottieData} loop autoplay={!reduce} />
        </div>
      ) : null}
    </div>
  );
}
