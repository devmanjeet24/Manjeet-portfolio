/**
 * One motion language for the whole site. Every animation takes its easing and timing from
 * here (CSS mirrors these values as --ease-out / --dur-* in globals.css).
 */

/** Expo-like ease-out: fast start, long soft landing. */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Seconds. */
export const DURATION = {
  /** Hover feedback, small state changes. */
  fast: 0.3,
  /** Fades, small reveals. */
  base: 0.6,
  /** Headings, cards. */
  slow: 0.9,
  /** Divider lines, large surfaces. */
  slower: 1.2,
} as const;

/** Seconds between siblings in a staggered reveal. */
export const STAGGER = {
  chars: 0.025,
  words: 0.07,
  lines: 0.12,
  items: 0.08,
} as const;

/** Distance (px) a block travels while it fades in. */
export const REVEAL_DISTANCE = 28;

/** In-view trigger: fires a little before the element is fully on screen, only once. */
export const VIEWPORT = { once: true, margin: "0px 0px -12% 0px" } as const;

/** GSAP easing for ScrollTrigger timelines (the same curve family as EASE above). */
export const GSAP_EASE = "power3.out";
export const GSAP_EASE_INOUT = "power3.inOut";

/**
 * Pinned "Process" section. Timeline units: chapter `i` is current at time `i`, the whole
 * timeline is `chapters` long and is pinned for `scrollPerChapter` of scrolling per chapter.
 */
export const PROCESS_MOTION = {
  /** Pinned scroll distance per chapter, in % of the viewport height. */
  scrollPerChapter: 55,
  /** Half-width of a chapter change, in timeline units. */
  transition: 0.2,
  /** How long text lines take to slide through their masks. */
  textDuration: 0.25,
  /** Scrub smoothing, in seconds. */
  scrub: 1,
} as const;
