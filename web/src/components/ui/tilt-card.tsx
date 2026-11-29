"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { useTilt } from "@/hooks/use-tilt";

type TiltCardProps = Omit<HTMLMotionProps<"div">, "onPointerMove" | "onPointerLeave"> & {
  /** Maximum tilt in degrees. */
  max?: number;
  /** CSS perspective in px (smaller = stronger 3D). */
  perspective?: number;
};

/**
 * Card that leans toward the pointer (spring-smoothed). Touch and reduced motion stay flat
 * (see useTilt). Pass any motion div props; `style` is merged with the tilt.
 */
export function TiltCard({
  max = 6,
  perspective = 1100,
  style,
  ...props
}: TiltCardProps) {
  const tilt = useTilt(max);
  return (
    <motion.div
      {...props}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      style={{
        rotateX: tilt.rotateX,
        rotateY: tilt.rotateY,
        transformPerspective: perspective,
        ...style,
      }}
    />
  );
}
