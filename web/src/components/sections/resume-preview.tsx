"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { profile } from "@/data/profile";
import { useTilt } from "@/hooks/use-tilt";

export function ResumePreview({ onOpen }: { onOpen: () => void }) {
  const tilt = useTilt(7);

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      data-cursor="view"
      data-cursor-label="Open"
      aria-label="Open the resume preview"
      style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY, transformPerspective: 1100 }}
      className="group relative block aspect-[1/1.414] w-full max-w-md text-left"
    >
      {/* paper */}
      <span className="absolute inset-0 block overflow-hidden rounded-md bg-white shadow-2xl ring-1 shadow-black/40 ring-black/10 transition-shadow duration-500 group-hover:shadow-[0_40px_80px_-24px_rgba(0,0,0,0.55)]">
        <Image
          src="/images/resume-preview.jpg"
          alt={`Page one of ${profile.name}'s resume`}
          fill
          sizes="(min-width: 768px) 448px, 90vw"
          className="object-cover object-top"
        />
      </span>
      {/* file tag */}
      <span
        aria-hidden
        className="bg-background border-border text-muted absolute -top-3 -right-3 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase"
      >
        PDF
      </span>
    </motion.button>
  );
}
