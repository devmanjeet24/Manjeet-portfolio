"use client";

import gsap from "gsap";
import { useEffect, useRef, type ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { processChapters } from "@/data/process";
import { useMousePosition } from "@/hooks/use-mouse-position";
import { PROCESS_VISUALS } from "./chapter-visuals";
import { ProcessRail } from "./process-rail";
import { buildPinned, buildStacked } from "./process-timeline";

/** Keep in sync with the media query in globals.css (`.process-section`). */
const DESKTOP =
  "(min-width: 1024px) and (min-height: 740px) and (prefers-reduced-motion: no-preference)";
const STACKED =
  "((max-width: 1023px) or (max-height: 739px)) and (prefers-reduced-motion: no-preference)";

const total = String(processChapters.length).padStart(2, "0");

/**
 * The section shell and its animation setup. Tall desktop with motion: pinned, scrubbed chapters.
 * Anything else: stacked chapters with a simple reveal (none under reduced motion).
 * The text of every chapter is always in the DOM, whatever the layout.
 */
export function ProcessScrolly({ header }: { header: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { x: mouseX, y: mouseY } = useMousePosition();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const debug = new URLSearchParams(window.location.search).get("debug") === "1";

    const mm = gsap.matchMedia();
    mm.add(DESKTOP, () => buildPinned(section, { debug, mouseX, mouseY }));
    mm.add(STACKED, () => buildStacked(section));
    return () => mm.revert();
  }, [mouseX, mouseY]);

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="process-heading"
      className="process-section relative isolate overflow-hidden py-24 md:py-32"
    >
      {/* One quiet glow, the same accent as the rest of the site */}
      <div
        aria-hidden
        className="bg-accent/10 pointer-events-none absolute top-1/3 -right-40 -z-10 h-[420px] w-[760px] rounded-full blur-[140px]"
      />

      <Container size="wide" data-process-body className="process-body relative">
        {header}

        <div className="process-chapters mt-12 space-y-20 lg:space-y-0">
          {processChapters.map((chapter) => {
            const Visual = PROCESS_VISUALS[chapter.id];
            return (
              <article
                key={chapter.id}
                data-chapter={chapter.id}
                data-title={chapter.title}
                aria-labelledby={`process-${chapter.id}`}
                className="process-chapter grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[2fr_3fr] lg:gap-14"
              >
                <div>
                  <div className="overflow-hidden pb-1">
                    <div data-rise>
                      <p className="text-accent font-mono text-[13px] tracking-[0.22em] uppercase">
                        Step {chapter.number}
                        <span className="text-muted"> / {total}</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 overflow-hidden pb-1">
                    <div data-rise>
                      <h3
                        id={`process-${chapter.id}`}
                        className="font-display text-5xl leading-none tracking-tight md:text-6xl"
                      >
                        {chapter.title}
                      </h3>
                    </div>
                  </div>
                  <div className="mt-5 overflow-hidden pb-1">
                    <div data-rise>
                      <p className="text-muted max-w-md leading-relaxed">
                        {chapter.description}
                      </p>
                    </div>
                  </div>
                  <dl className="border-border mt-6 max-w-md border-t font-mono text-[13px]">
                    {(
                      [
                        ["Output", chapter.output],
                        ["Tools", chapter.tools],
                      ] as const
                    ).map(([term, detail]) => (
                      <div
                        key={term}
                        data-meta
                        className="border-border grid grid-cols-[4.5rem_1fr] gap-3 border-b py-2.5"
                      >
                        <dt className="text-muted tracking-[0.14em] uppercase">{term}</dt>
                        <dd>{detail}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <figure className="process-stage-wrap">
                  <div
                    data-stage
                    data-cursor="view"
                    className="process-stage border-border bg-surface-glass process-grid relative flex min-h-[27rem] w-full flex-col overflow-hidden rounded-2xl border sm:min-h-[29rem]"
                  >
                    <figcaption className="border-border bg-background/80 flex items-center justify-between gap-3 border-b px-4 py-2.5 font-mono text-xs tracking-[0.14em] uppercase backdrop-blur-sm">
                      <span className="text-accent shrink-0 whitespace-nowrap">
                        Fig. {chapter.number}
                      </span>
                      <span className="text-muted truncate normal-case">
                        {chapter.caption}
                      </span>
                    </figcaption>
                    <div data-tilt className="min-h-0 flex-1">
                      <Visual />
                    </div>
                  </div>
                </figure>
              </article>
            );
          })}
        </div>

        <ProcessRail chapters={processChapters} />
      </Container>
    </section>
  );
}
