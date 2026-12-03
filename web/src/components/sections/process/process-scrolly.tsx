"use client";

import gsap from "gsap";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { processChapters } from "@/data/process";
import { useMousePosition } from "@/hooks/use-mouse-position";
import { PROCESS_VISUALS } from "./chapter-visuals";
import { ProcessRail } from "./process-rail";
import { buildPinned, buildStacked } from "./process-timeline";

const DESKTOP = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const STACKED = "(max-width: 1023px) and (prefers-reduced-motion: no-preference)";

const accentOf = (i: number) =>
  ({ "--chapter": `var(--process-${i + 1})` }) as CSSProperties;

/**
 * The section shell and its animation setup. Desktop with motion: pinned, scrubbed chapters.
 * Small screens: stacked chapters with a simple reveal. Reduced motion: stacked and static.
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
      {/* One soft glow per chapter; the timeline cross-fades them */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {processChapters.map((chapter, i) => (
          <div
            key={chapter.id}
            data-glow
            className="absolute inset-0 not-first:opacity-0"
            style={{
              background: `radial-gradient(55% 60% at 72% 52%, color-mix(in srgb, var(--process-${i + 1}) 20%, transparent), transparent 70%)`,
            }}
          />
        ))}
      </div>

      <Container size="wide" data-process-body className="process-body relative lg:pl-20">
        <ProcessRail chapters={processChapters} />
        {header}

        <div className="process-chapters mt-12 space-y-16 md:space-y-24 lg:space-y-0">
          <div aria-hidden className="process-numroll ghost-number font-display">
            <div data-numcol className="flex flex-col">
              {processChapters.map((chapter) => (
                <span key={chapter.id} className="block h-[1em] leading-none">
                  {chapter.number}
                </span>
              ))}
            </div>
          </div>

          {processChapters.map((chapter, i) => {
            const Visual = PROCESS_VISUALS[chapter.id];
            return (
              <article
                key={chapter.id}
                data-chapter={chapter.id}
                data-title={chapter.title}
                aria-labelledby={`process-${chapter.id}`}
                style={accentOf(i)}
                className="process-chapter grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12"
              >
                <div className="process-text">
                  <p
                    aria-hidden
                    className="process-num ghost-number font-display text-8xl leading-none"
                  >
                    {chapter.number}
                  </p>
                  <div className="mt-3 overflow-hidden pb-1 lg:mt-0">
                    <div data-rise>
                      <h3
                        id={`process-${chapter.id}`}
                        className="font-display text-4xl leading-tight tracking-tight md:text-5xl"
                      >
                        <span className="sr-only">Step {Number(chapter.number)}: </span>
                        {chapter.title}
                      </h3>
                    </div>
                  </div>
                  <div className="mt-4 overflow-hidden pb-1">
                    <div data-rise>
                      <p className="text-muted max-w-md leading-relaxed">
                        {chapter.description}
                      </p>
                    </div>
                  </div>
                  <ul aria-label="Technologies" className="mt-6 flex flex-wrap gap-2">
                    {chapter.tech.map((t) => (
                      <li key={t} data-chip>
                        <Badge className="pc-border pc-text">{t}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="process-stage-wrap">
                  <div
                    data-stage
                    data-cursor="view"
                    aria-hidden
                    className="process-stage border-border bg-surface-glass shadow-glow relative w-full overflow-hidden rounded-3xl border backdrop-blur-md"
                  >
                    <div data-tilt className="size-full">
                      <Visual />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
