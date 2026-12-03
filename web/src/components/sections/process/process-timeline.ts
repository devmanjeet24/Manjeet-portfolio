import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MotionValue } from "framer-motion";
import { GSAP_EASE, GSAP_EASE_INOUT, PROCESS_MOTION } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

const { transition: HALF, textDuration, scrub } = PROCESS_MOTION;

type Timeline = gsap.core.Timeline;
type Internals = (tl: Timeline, chapter: HTMLElement, at: number) => void;

const all = <T extends Element = HTMLElement>(selector: string, scope: Element) =>
  gsap.utils.toArray<T>(selector, scope);

/* Each chapter's visual plays between `at + 0.05` and `at + 0.85` of its own segment. */

const understand: Internals = (tl, ch, at) => {
  const from = [
    { x: -90, y: -60, rotation: -8 },
    { x: 0, y: -80, rotation: 5 },
    { x: 90, y: -60, rotation: 8 },
    { x: -80, y: 80, rotation: 6 },
    { x: 80, y: 80, rotation: -6 },
  ];
  all("[data-u-card]", ch).forEach((card, k) => {
    tl.fromTo(
      card,
      { ...from[k % from.length], opacity: 0 },
      { x: 0, y: 0, rotation: 0, opacity: 1, duration: 0.3, ease: GSAP_EASE },
      at + 0.08 + k * 0.07,
    );
  });
  tl.fromTo(
    all<SVGElement>("[data-u-mask]", ch),
    { strokeDashoffset: 1 },
    { strokeDashoffset: 0, duration: 0.25, ease: "none", stagger: 0.06 },
    at + 0.5,
  );
};

const design: Internals = (tl, ch, at) => {
  tl.fromTo(
    all("[data-d-fill]", ch),
    { opacity: 0, scale: 0.92 },
    { opacity: 1, scale: 1, duration: 0.22, ease: GSAP_EASE, stagger: 0.05 },
    at + 0.08,
  );
  tl.fromTo(
    all("[data-d-bar]", ch),
    { scaleY: 0, transformOrigin: "50% 100%" },
    { scaleY: 1, duration: 0.2, ease: GSAP_EASE, stagger: 0.03 },
    at + 0.38,
  );
  tl.fromTo(
    all("[data-d-box]", ch),
    { opacity: 0, scale: 0.85 },
    { opacity: 1, scale: 1, duration: 0.15, ease: GSAP_EASE, stagger: 0.12 },
    at + 0.45,
  );
  tl.fromTo(
    all<SVGElement>("[data-d-arrow]", ch),
    { strokeDashoffset: 1 },
    { strokeDashoffset: 0, duration: 0.14, ease: "none", stagger: 0.12 },
    at + 0.52,
  );
};

const build: Internals = (tl, ch, at) => {
  tl.fromTo(
    all("[data-b-line]", ch),
    { clipPath: "inset(0 100% 0 0)", x: -6 },
    { clipPath: "inset(0 0% 0 0)", x: 0, duration: 0.14, ease: "none", stagger: 0.075 },
    at + 0.08,
  );
  tl.fromTo(
    all("[data-b-chip]", ch),
    { opacity: 0, scale: 0.85 },
    { opacity: 1, scale: 1, duration: 0.2, ease: GSAP_EASE, stagger: 0.07 },
    at + 0.2,
  );
  tl.fromTo(
    all("[data-b-float]", ch),
    { y: 16 },
    { y: -16, duration: 0.85, ease: "none", stagger: 0.04 },
    at,
  );
};

const ship: Internals = (tl, ch, at) => {
  tl.fromTo(
    all("[data-s-step]", ch),
    { opacity: 0, x: -10 },
    { opacity: 1, x: 0, duration: 0.12, ease: GSAP_EASE, stagger: 0.14 },
    at + 0.08,
  );
  tl.fromTo(
    all("[data-s-check]", ch),
    { scale: 0 },
    { scale: 1, duration: 0.1, ease: "back.out(2)", stagger: 0.14 },
    at + 0.22,
  );
  tl.fromTo(
    all("[data-s-bar]", ch),
    { scaleX: 0, transformOrigin: "0% 50%" },
    { scaleX: 1, duration: 0.62, ease: "none" },
    at + 0.14,
  );
  const pct = ch.querySelector<HTMLElement>("[data-s-pct]");
  if (pct) {
    const proxy = { v: 0 };
    tl.fromTo(
      proxy,
      { v: 0 },
      {
        v: 100,
        duration: 0.62,
        ease: "none",
        onUpdate: () => {
          pct.textContent = `${Math.round(proxy.v)}%`;
        },
      },
      at + 0.14,
    );
  }
  tl.fromTo(
    all("[data-s-browser]", ch),
    { opacity: 0, scale: 0.88, y: 16 },
    { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: GSAP_EASE },
    at + 0.5,
  );
  tl.fromTo(
    all("[data-s-live]", ch),
    { opacity: 0, scale: 0.6 },
    { opacity: 1, scale: 1, duration: 0.12, ease: "back.out(2)" },
    at + 0.74,
  );
};

const INTERNALS: Record<string, Internals> = { understand, design, build, ship };

interface PinnedOptions {
  debug: boolean;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

/**
 * Desktop with motion allowed: pins the section and scrubs one timeline across all chapters.
 * Returns a cleanup for the things GSAP does not track (listeners, observers).
 */
export function buildPinned(section: HTMLElement, opts: PinnedOptions): () => void {
  const body = section.querySelector<HTMLElement>("[data-process-body]");
  const chapters = all("[data-chapter]", section);
  if (!body || chapters.length === 0) return () => {};

  const n = chapters.length;
  const last = n - 1;
  const glows = all("[data-glow]", section);
  const numCol = section.querySelector<HTMLElement>("[data-numcol]");
  const railCount = section.querySelector<HTMLElement>("[data-rail-count]");
  const railFill = section.querySelector<HTMLElement>("[data-rail-fill]");
  const rail = section.querySelector<HTMLElement>("[data-rail]");
  const dots = all("[data-rail-dot]", section);
  const cleanups: Array<() => void> = [];

  gsap.set(chapters.slice(1), { autoAlpha: 0 });
  gsap.set(glows.slice(1), { opacity: 0 });
  if (railFill) gsap.set(railFill, { scaleY: 0 });

  // Entry: heading and stage grow in just before the pin starts; the first chapter's text is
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
    { scale: 0.92, opacity: 0, transformOrigin: "50% 30%" },
    { scale: 1, opacity: 1, duration: 1 },
    0,
  );

  // Dots and progressbar follow the chapter that is current.
  let activeIndex = -1;
  const setActive = (progress: number) => {
    const index = Math.max(0, Math.min(last, Math.floor(progress * n + HALF * 0.75)));
    if (index === activeIndex) return;
    activeIndex = index;
    dots.forEach((dot, i) => {
      dot.dataset.active = String(i === index);
      dot.dataset.reached = String(i <= index);
    });
    const title = chapters[index].dataset.title ?? "";
    rail?.setAttribute("aria-valuenow", String(index + 1));
    rail?.setAttribute("aria-valuetext", `Chapter ${index + 1} of ${n}: ${title}`);
  };

  const tl = gsap.timeline({
    defaults: { ease: GSAP_EASE },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: `+=${n * 100}%`,
      pin: true,
      scrub,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      markers: opts.debug,
      onUpdate: (self) => setActive(self.progress),
    },
  });

  chapters.forEach((chapter, i) => {
    const rises = all("[data-rise]", chapter);
    const chips = all("[data-chip]", chapter);
    const stage = chapter.querySelector<HTMLElement>("[data-stage]");
    const chipIn = {
      scale: 1,
      opacity: 1,
      duration: 0.2,
      ease: "back.out(1.6)",
      stagger: 0.05,
    };

    if (i === 0) {
      entry.fromTo(
        rises,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.3, stagger: 0.08, ease: GSAP_EASE },
        0.55,
      );
      entry.fromTo(
        chips,
        { scale: 0.6, opacity: 0 },
        { ...chipIn, duration: 0.25 },
        0.75,
      );
    } else {
      tl.set(chapter, { autoAlpha: 1 }, i - HALF);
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
      tl.fromTo(chips, { scale: 0.6, opacity: 0 }, chipIn, i + 0.1);
    }

    INTERNALS[chapter.dataset.chapter ?? ""]?.(tl, chapter, i);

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
      tl.to(chips, { opacity: 0, scale: 0.8, duration: 0.15, ease: "power2.in" }, out);
      if (stage)
        tl.to(stage, { scale: 0.97, duration: HALF * 1.5, ease: "power1.in" }, out);
      tl.set(chapter, { autoAlpha: 0 }, i + 1 + HALF * 0.5);
    }
  });

  // Chapter changes: background glow, big number, rail counter and rail line.
  for (let i = 1; i < n; i++) {
    const at = i - HALF;
    tl.to(glows[i - 1], { opacity: 0, duration: HALF * 2, ease: "none" }, at);
    tl.to(glows[i], { opacity: 1, duration: HALF * 2, ease: "none" }, at);
    const roll = {
      yPercent: -(100 / n) * i,
      duration: HALF * 1.5,
      ease: GSAP_EASE_INOUT,
    };
    if (numCol) tl.to(numCol, roll, at);
    if (railCount) tl.to(railCount, roll, at);
    if (railFill) {
      tl.to(
        railFill,
        { scaleY: i / last, duration: HALF * 1.5, ease: GSAP_EASE_INOUT },
        at,
      );
    }
  }

  // Exit: the whole stage settles back a little before the pin is released.
  tl.fromTo(
    body,
    { scale: 1, opacity: 1 },
    { scale: 0.95, opacity: 0.4, duration: 0.3, ease: "none", immediateRender: false },
    n - 0.3,
  );

  // Pointer: the stage tilts a little and the depth layers drift (mouse and trackpad only).
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const tilts = all("[data-tilt]", section);
    gsap.set(tilts, { transformPerspective: 1100 });
    const rotY = gsap.quickTo(tilts, "rotationY", { duration: 0.6, ease: GSAP_EASE });
    const rotX = gsap.quickTo(tilts, "rotationX", { duration: 0.6, ease: GSAP_EASE });
    const layers = all("[data-depth]", section).map((el) => ({
      depth: Number(el.dataset.depth ?? 0),
      x: gsap.quickTo(el, "x", { duration: 0.8, ease: GSAP_EASE }),
      y: gsap.quickTo(el, "y", { duration: 0.8, ease: GSAP_EASE }),
    }));
    cleanups.push(
      opts.mouseX.on("change", (v) => {
        rotY(v * 5);
        layers.forEach((l) => l.x(v * l.depth));
      }),
      opts.mouseY.on("change", (v) => {
        rotX(-v * 4);
        layers.forEach((l) => l.y(v * l.depth));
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

/** Small screens (motion allowed): no pin, each chapter simply fades up once as it arrives. */
export function buildStacked(section: HTMLElement): void {
  all("[data-chapter]", section).forEach((chapter) => {
    gsap.from(chapter, {
      opacity: 0,
      y: 28,
      duration: 0.8,
      ease: GSAP_EASE,
      scrollTrigger: { trigger: chapter, start: "top 85%", once: true },
    });
  });
}
