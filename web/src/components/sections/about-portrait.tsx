import Image from "next/image";
import { profile } from "@/data/profile";

/**
 * Shows the original photo (public/images/about-photo.jpg, not the cut-out used by the hero particles).
 * Styled image frame: on devices that can hover, the photo starts as a warm duotone with a
 * halftone dot screen and returns to full colour on hover. Touch devices always show colour.
 */
export function AboutPortrait() {
  return (
    <figure className="group border-border bg-surface relative aspect-[5/4] overflow-hidden rounded-2xl border">
      {/* Soft accent glow behind the figure */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60%_70%_at_55%_30%,var(--accent-glow),transparent_70%)]"
      />
      <Image
        src="/images/about-photo.jpg"
        alt={`Portrait of ${profile.name}`}
        fill
        sizes="(min-width: 1024px) 520px, 100vw"
        className="object-cover object-[50%_6%] transition-[filter,transform] duration-700 [@media(hover:hover)]:contrast-125 [@media(hover:hover)]:grayscale [@media(hover:hover)]:group-hover:scale-105 [@media(hover:hover)]:group-hover:contrast-100 [@media(hover:hover)]:group-hover:grayscale-0"
      />
      {/* Duotone tint + halftone screen: fade away on hover (hover-capable devices only) */}
      <div
        aria-hidden
        className="bg-accent pointer-events-none absolute inset-0 hidden opacity-25 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0 [@media(hover:hover)]:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden [background-image:radial-gradient(circle,rgb(0_0_0/0.85)_0.8px,transparent_1.3px)] [background-size:5px_5px] opacity-25 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0 dark:opacity-40 [@media(hover:hover)]:block"
      />
      <figcaption className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 font-mono text-xs tracking-[0.22em] text-white/85 uppercase backdrop-blur-sm">
        <span className="text-[#f0b48a]">Fig. 01</span>
        <span className="hidden [@media(hover:hover)]:inline"> / hover for colour</span>
      </figcaption>
    </figure>
  );
}
