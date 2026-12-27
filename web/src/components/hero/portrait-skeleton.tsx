import Image from "next/image";
import { cn } from "@/lib/cn";
import { PORTRAIT } from "@/lib/portrait-config";

/**
 * What the hero shows until the particles are drawn: the photo itself, toned and faded like
 * the particle version and in the same place, so the two cross-fade without a jump. It is
 * in the server HTML and preloaded (see app/page.tsx), so it does not wait for any script.
 */
export function PortraitSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("grid size-full place-items-center", className)}>
      {/* 1 / 1.06: the particle scene leaves that margin around the portrait (FIT_MARGIN). */}
      <div className="relative size-[94.34%] [mask-image:linear-gradient(to_bottom,#000_38%,transparent_76%)] grayscale-[0.7]">
        {/* unoptimized: the same URL as the preload and the particle sampler, so one download. */}
        <Image
          src={PORTRAIT.src}
          alt=""
          fill
          unoptimized
          loading="eager"
          className="object-contain"
        />
      </div>
    </div>
  );
}
