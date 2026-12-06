"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { DURATION, EASE, VIEWPORT } from "@/lib/motion";
import type { ContributionDay } from "@/lib/github";

const LEVEL_CLASS = [
  "bg-foreground/[0.07]",
  "bg-accent/25",
  "bg-accent/50",
  "bg-accent/75",
  "bg-accent",
] as const;

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const FULL = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);

interface ContributionGraphProps {
  days: readonly ContributionDay[];
}

/**
 * A year of contributions as a week-by-week grid (Sunday at the top), tinted with the site's
 * accent instead of GitHub green. Hover or focus a day to read it; the full list is also in a
 * visually hidden summary for screen readers. It wipes in from the left once.
 */
export function ContributionGraph({ days }: ContributionGraphProps) {
  const [active, setActive] = useState<ContributionDay | null>(null);

  const { cells, months } = useMemo(() => {
    const lead = days.length ? parse(days[0].date).getUTCDay() : 0;
    const padded: Array<ContributionDay | null> = [
      ...Array<null>(lead).fill(null),
      ...days,
    ];
    const labels: Array<{ week: number; text: string }> = [];
    let lastMonth = -1;
    for (let w = 0; w * 7 < padded.length; w++) {
      const first = padded.slice(w * 7, w * 7 + 7).find((d) => d !== null);
      if (!first) continue;
      const month = parse(first.date).getUTCMonth();
      if (month !== lastMonth) {
        labels.push({ week: w, text: MONTH.format(parse(first.date)) });
        lastMonth = month;
      }
    }
    return { cells: padded, months: labels };
  }, [days]);

  const weeks = Math.ceil(cells.length / 7);
  const busiest = useMemo(
    () => days.reduce((best, d) => (d.count > best.count ? d : best), days[0]),
    [days],
  );

  return (
    <div>
      <div className="-mx-2 overflow-x-auto px-2 pb-2" data-lenis-prevent>
        <motion.div
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          whileInView={{ clipPath: "inset(0 0% 0 0)" }}
          viewport={VIEWPORT}
          transition={{ duration: DURATION.slow * 1.6, ease: EASE }}
          className="min-w-[44rem]"
          onMouseLeave={() => setActive(null)}
        >
          <div
            aria-hidden
            className="text-muted relative mb-2 h-4 font-mono text-xs tracking-[0.08em]"
          >
            {months.map((m) => (
              <span
                key={`${m.week}-${m.text}`}
                className="absolute"
                style={{ left: `${(m.week / weeks) * 100}%` }}
              >
                {m.text}
              </span>
            ))}
          </div>
          <div
            className="grid grid-flow-col grid-rows-7 gap-[3px]"
            style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
          >
            {cells.map((day, i) =>
              day ? (
                <button
                  key={day.date}
                  type="button"
                  tabIndex={-1}
                  aria-hidden
                  onMouseEnter={() => setActive(day)}
                  onFocus={() => setActive(day)}
                  className={cn(
                    "aspect-square w-full rounded-[3px] transition-transform duration-150 hover:scale-150",
                    LEVEL_CLASS[day.level],
                    active?.date === day.date && "ring-foreground/60 ring-1",
                  )}
                />
              ) : (
                <span key={`pad-${i}`} aria-hidden />
              ),
            )}
          </div>
        </motion.div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-xs tracking-[0.08em]">
        <p aria-live="polite" className="text-muted min-h-[1.25rem]">
          {active ? (
            <>
              <span className="text-foreground">
                {active.count} {active.count === 1 ? "contribution" : "contributions"}
              </span>{" "}
              on {FULL.format(parse(active.date))}
            </>
          ) : (
            <>
              Busiest day:{" "}
              <span className="text-foreground">{busiest.count} contributions</span> on{" "}
              {FULL.format(parse(busiest.date))}
            </>
          )}
        </p>
        <p aria-hidden className="text-muted flex items-center gap-1.5">
          Less
          {LEVEL_CLASS.map((cls) => (
            <span key={cls} className={cn("size-3 rounded-[3px]", cls)} />
          ))}
          More
        </p>
      </div>

      <p className="sr-only">
        {days.reduce((sum, d) => sum + d.count, 0)} public contributions in the last year.
      </p>
    </div>
  );
}
