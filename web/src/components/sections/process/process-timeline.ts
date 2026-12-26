import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MotionValue } from "framer-motion";
import { GSAP_EASE, GSAP_EASE_INOUT, PROCESS_MOTION } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const { transition: HALF, textDuration, scrub } = PROCESS_MOTION;

type Timeline = gsap.core.Timeline;
/** Plays one chapter's figure; `at` is the chapter's start on the timeline (one unit per chapter). */
type Figure = (tl: Timeline, chapter: HTMLElement, at: number) => void;

const all = <T extends Element = HTMLElement>(selector: string, scope: Element) =>
  gsap.utils.toArray<T>(selector, scope);

/** Reveals a row from the left, like a line being written. */
const WRITE_FROM = { clipPath: "inset(0 100% 0 0)" };
const WRITE_TO = { clipPath: "inset(0 0% 0 0)" };

const understand: Figure = (tl, ch, at) => {
  tl.fromTo(
    all("[data-u-row]", ch),
    { ...WRITE_FROM, y: 6 },
    { ...WRITE_TO, y: 0, duration: 0.14, ease: "none", stagger: 0.09 },
    at + 0.1,
  );
  tl.fromTo(
    all("[data-u-mark]", ch),
    { scaleX: 0, transformOrigin: "0% 50%" },
    { scaleX: 1, duration: 0.14, ease: GSAP_EASE },
    at + 0.62,
  );
};

const design: Figure = (tl, ch, at) => {
  tl.fromTo(
    all("[data-d-box]", ch),
    { opacity: 0, y: 8 },
    { opacity: 1, y: 0, duration: 0.14, ease: GSAP_EASE, stagger: 0.1 },
    at + 0.08,
  );
  tl.fromTo(
    all<SVGElement>("[data-d-arrow]", ch),
    { strokeDashoffset: 1 },
    { strokeDashoffset: 0, duration: 0.1, ease: "none", stagger: 0.1 },
    at + 0.14,
  );
  tl.fromTo(
    all("[data-d-row]", ch),
    { ...WRITE_FROM },
    { ...WRITE_TO, duration: 0.12, ease: "none", stagger: 0.07 },
    at + 0.4,
  );
  tl.fromTo(
    all("[data-d-note]", ch),
    { opacity: 0, x: -8 },
    { opacity: 1, x: 0, duration: 0.14, ease: GSAP_EASE },
    at + 0.72,
  );
};

const build: Figure = (tl, ch, at) => {
  tl.fromTo(
    all("[data-b-line]", ch),
    { ...WRITE_FROM },
    { ...WRITE_TO, duration: 0.1, ease: "none", stagger: 0.062 },
    at + 0.06,
  );
  tl.fromTo(
    all("[data-b-caret]", ch),
    { opacity: 0 },
    { opacity: 1, duration: 0.05, ease: "none" },
    at + 0.68,
  );
  tl.fromTo(
    all("[data-b-stat]", ch),
    { opacity: 0, y: 8 },
    { opacity: 1, y: 0, duration: 0.14, ease: GSAP_EASE, stagger: 0.07 },
    at + 0.7,
  );
};

const ship: Figure = (tl, ch, at) => {
  tl.fromTo(
    all("[data-s-step]", ch),
    { opacity: 0, x: -8 },
    { opacity: 1, x: 0, duration: 0.1, ease: GSAP_EASE, stagger: 0.12 },
    at + 0.06,
  );
  tl.fromTo(
    all("[data-s-check]", ch),
    { scale: 0 },
    { scale: 1, duration: 0.08, ease: "back.out(2)", stagger: 0.12 },
    at + 0.18,
  );
  tl.fromTo(
    all("[data-s-json]", ch),
    { ...WRITE_FROM },
    { ...WRITE_TO, duration: 0.1, ease: "none", stagger: 0.07 },
    at + 0.5,
  );
  const count = ch.querySelector<HTMLElement>("[data-s-count]");
  if (count) {
    const proxy = { v: 0 };
    tl.fromTo(
      proxy,
      { v: 0 },
      {
        v: 46,
        duration: 0.25,
        ease: "none",
        onUpdate: () => {
          count.textContent = String(Math.round(proxy.v));
        },
      },
      at + 0.55,
    );
  }
  tl.fromTo(
    all("[data-s-live]", ch),
    { opacity: 0, y: 8 },
    { opacity: 1, y: 0, duration: 0.14, ease: GSAP_EASE },
    at + 0.78,
  );
};

const FIGURES: Record<string, Figure> = { understand, design, build, ship };

interface PinnedOptions {
  debug: boolean;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

/**
 * Tall desktop with motion allowed: pins the section and scrubs one timeline across all chapters.
 * Returns a cleanup for the things GSAP does not track (listeners, observers).
 */
export function buildPinned(section: HTMLElement, opts: PinnedOptions): () => void {
  const body = section.querySelector<HTMLElement>("[data-process-body]");
  const chapters = all("[data-chapter]", section);
  if (!body || chapters.length === 0) return () => {};

  const n = chapters.length;
  const last = n - 1;
  const railFill = section.querySelector<HTMLElement>("[data-rail-fill]");
  const rail = section.querySelector<HTMLElement>("[data-rail]");
  const stops = all("[data-rail-stop]", section);
  const cleanups: Array<() => void> = [];

  // Chapters are switched with opacity (not visibility) so every chapter's text stays available
  // to screen readers while the section is pinned.
  gsap.set(chapters.slice(1), { opacity: 0 });
  if (railFill) gsap.set(railFill, { scaleX: 0 });

  // Entry: the section settles in just before the pin starts, and the first chapter's text is
  // already in place when the pin begins.
  const entry = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section,
      start: "top 80%",
      end: "top top",
      scrub: true,
      markers: opts.debug,
    },
  });
  entry.fromTo(
    body,
    { scale: 0.96, opacity: 0, transformOrigin: "50% 30%" },
    { scale: 1, opacity: 1, duration: 1 },
    0,
  );

  // Rail stops and progressbar follow the chapter that is current.
  let activeIndex = -1;
  const setActive = (progress: number) => {
    const index = Math.max(0, Math.min(last, Math.floor(progress * n + HALF * 0.75)));
    if (index === activeIndex) return;
    activeIndex = index;
    stops.forEach((stop, i) => {
      stop.dataset.active = String(i === index);
      stop.dataset.reached = String(i <= index);
    });
    const title = chapters[index].dataset.title ?? "";
    rail?.setAttribute("aria-valuenow", String(index + 1));
    rail?.setAttribute("aria-valuetext", `Step ${index + 1} of ${n}: ${title}`);
  };

  let pinnedNow = false;
  const tl = gsap.timeline({
    defaults: { ease: GSAP_EASE },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: `+=${n * PROCESS_MOTION.scrollPerChapter}%`,
      pin: true,
      scrub,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      markers: opts.debug,
      onUpdate: (self) => setActive(self.progress),
      onToggle: (self) => {
        pinnedNow = self.isActive;
      },
    },
  });

  chapters.forEach((chapter, i) => {
    const rises = all("[data-rise]", chapter);
    const meta = all("[data-meta]", chapter);
    const stage = chapter.querySelector<HTMLElement>("[data-stage]");

    if (i === 0) {
      entry.fromTo(
        rises,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.3, stagger: 0.08, ease: GSAP_EASE },
        0.55,
      );
      entry.fromTo(
        meta,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, stagger: 0.1 },
        0.75,
      );
    } else {
      tl.set(chapter, { opacity: 1 }, i - HALF);
      if (stage) {
        tl.fromTo(
          stage,
          { clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: HALF * 1.5, ease: "power2.inOut" },
          i - HALF,
        );
      }
      tl.fromTo(
        rises,
        { yPercent: 110 },
        { yPercent: 0, duration: textDuration, stagger: 0.06 },
        i - 0.05,
      );
      tl.fromTo(
        meta,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, stagger: 0.08 },
        i + 0.08,
      );
    }

    FIGURES[chapter.dataset.chapter ?? ""]?.(tl, chapter, i);

    if (i < last) {
      const out = i + 1 - HALF * 1.25;
      tl.to(
        rises,
        {
          yPercent: -110,
          duration: textDuration * 0.9,
          stagger: 0.05,
          ease: "power2.in",
        },
        out,
      );
      tl.to(meta, { opacity: 0, duration: 0.15, ease: "power2.in" }, out);
      if (stage)
        tl.to(stage, { scale: 0.97, duration: HALF * 1.5, ease: "power1.in" }, out);
      tl.set(chapter, { opacity: 0 }, i + 1 + HALF * 0.5);
    }
  });

  // Chapter changes move the rail line on.
  if (railFill) {
    for (let i = 1; i < n; i++) {
      tl.to(
        railFill,
        { scaleX: i / last, duration: HALF * 1.5, ease: GSAP_EASE_INOUT },
        i - HALF,
      );
    }
  }

  // Exit: the whole stage settles back a little before the pin is released.
  tl.fromTo(
    body,
    { scale: 1, opacity: 1 },
    { scale: 0.96, opacity: 0.5, duration: 0.3, ease: "none", immediateRender: false },
    n - 0.3,
  );

  // Pointer: the figure leans a couple of degrees toward the mouse. Mouse and trackpad only, and
  // only while the section is pinned (so moving the mouse elsewhere does no work here).
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const tilts = all("[data-stage]", section);
    gsap.set(tilts, { transformPerspective: 1200 });
    const rotY = gsap.quickTo(tilts, "rotationY", { duration: 0.7, ease: GSAP_EASE });
    const rotX = gsap.quickTo(tilts, "rotationX", { duration: 0.7, ease: GSAP_EASE });
    cleanups.push(
      opts.mouseX.on("change", (v) => {
        if (pinnedNow) rotY(v * 2.5);
      }),
      opts.mouseY.on("change", (v) => {
        if (pinnedNow) rotX(-v * 2);
      }),
    );
  }

  // Positions depend on what is above: refresh when fonts and images settle, and when the
  // Projects section above changes height (its Personal / Work tabs).
  const refresh = () => ScrollTrigger.refresh();
  void document.fonts?.ready.then(refresh);
  window.addEventListener("load", refresh);
  cleanups.push(() => window.removeEventListener("load", refresh));
  const above = section.previousElementSibling;
  if (above && typeof ResizeObserver !== "undefined") {
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, 150);
    });
    observer.observe(above);
    cleanups.push(() => {
      window.clearTimeout(timer);
      observer.disconnect();
    });
  }

  return () => cleanups.forEach((fn) => fn());
}

/**
 * Small or short screens (motion allowed): no pin. Each chapter fades up as it arrives, and its
 * figure then plays once by itself (rows written in, arrows drawn, code typed, checks ticked).
 * It is not tied to the scroll position, so it stays light and reliable on touch screens.
 */
export function buildStacked(section: HTMLElement): void {
  all("[data-chapter]", section).forEach((chapter) => {
    gsap.from(chapter, {
      opacity: 0,
      y: 28,
      duration: 0.8,
      ease: GSAP_EASE,
      scrollTrigger: { trigger: chapter, start: "top 85%", once: true },
    });

    const figure = FIGURES[chapter.dataset.chapter ?? ""];
    const stage = chapter.querySelector<HTMLElement>("[data-stage]");
    if (!figure || !stage) return;

    // The figure functions are written in "chapter units" (one unit is about one screen of
    // scrolling on desktop); timeScale turns that into roughly two seconds of playback.
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: GSAP_EASE },
      scrollTrigger: {
        trigger: stage,
        start: "top 80%",
        once: true,
        onEnter: () => void tl.play(),
      },
    });
    tl.timeScale(0.55);
    figure(tl, chapter, 0);
  });
}
