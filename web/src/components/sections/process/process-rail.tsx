import type { ProcessChapter } from "@/data/process";

/**
 * Vertical progress rail on the left of the pinned section. Visible only while the section is
 * pinned (CSS `.process-rail`). The timeline fills the line, rolls the counter and sets
 * `data-active` / `data-reached` on the dots; it also keeps the progressbar values current.
 */
export function ProcessRail({ chapters }: { chapters: readonly ProcessChapter[] }) {
  const last = chapters.length - 1;
  return (
    <div
      data-rail
      role="progressbar"
      aria-label="Process progress"
      aria-valuemin={1}
      aria-valuemax={chapters.length}
      aria-valuenow={1}
      aria-valuetext={`Chapter 1 of ${chapters.length}: ${chapters[0].title}`}
      className="process-rail absolute top-1/2 left-0 h-[42%] -translate-y-1/2 flex-col items-center"
    >
      <p
        aria-hidden
        className="text-muted absolute -top-10 left-0 flex items-center font-mono text-xs tracking-[0.18em] whitespace-nowrap"
      >
        <span className="inline-block h-[1em] overflow-hidden leading-none">
          <span data-rail-count className="flex flex-col">
            {chapters.map((c) => (
              <span key={c.id} className="block h-[1em] leading-none">
                {c.number}
              </span>
            ))}
          </span>
        </span>
        <span className="ml-1">/ {String(chapters.length).padStart(2, "0")}</span>
      </p>
      <div aria-hidden className="bg-border-strong relative mt-1 h-full w-px">
        <span
          data-rail-fill
          className="bg-accent absolute inset-0"
          style={{ transformOrigin: "50% 0%" }}
        />
        {chapters.map((c, i) => (
          <span
            key={c.id}
            className="group absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ top: `${(i / last) * 100}%` }}
          >
            <span
              data-rail-dot
              data-active={i === 0}
              data-reached={i === 0}
              className="bg-background border-border-strong data-[reached=true]:border-accent data-[active=true]:bg-accent relative block size-2.5 rounded-full border transition-colors duration-500"
            >
              <span className="bg-accent/40 absolute -inset-1 hidden animate-ping rounded-full group-has-[[data-active=true]]:block" />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
