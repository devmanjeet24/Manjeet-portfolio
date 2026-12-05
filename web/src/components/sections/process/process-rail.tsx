import type { ProcessChapter } from "@/data/process";

/**
 * Progress rail along the bottom of the pinned section: a hairline that fills as you scroll, with
 * the four step names. Visible only while the section is pinned (CSS `.process-rail`). The
 * timeline fills the line and sets `data-active` / `data-reached` on each stop; it also keeps the
 * progressbar values current for assistive tech.
 */
export function ProcessRail({ chapters }: { chapters: readonly ProcessChapter[] }) {
  return (
    <div
      data-rail
      role="progressbar"
      aria-label="Process progress"
      aria-valuemin={1}
      aria-valuemax={chapters.length}
      aria-valuenow={1}
      aria-valuetext={`Step 1 of ${chapters.length}: ${chapters[0].title}`}
      className="process-rail relative mt-5 grid-cols-4"
    >
      <div
        aria-hidden
        className="bg-border-strong absolute top-[5px] left-[5px] h-px w-[calc(75%-5px)]"
      >
        <span
          data-rail-fill
          className="bg-accent absolute inset-0"
          style={{ transformOrigin: "0% 50%" }}
        />
      </div>
      {chapters.map((chapter, i) => (
        <p
          key={chapter.id}
          aria-hidden
          data-rail-stop
          data-active={i === 0}
          data-reached={i === 0}
          className="group flex flex-col items-start gap-2.5"
        >
          <span className="bg-background border-border-strong group-data-[reached=true]:border-accent group-data-[active=true]:bg-accent relative z-10 block size-[11px] rounded-full border transition-colors duration-500" />
          <span className="text-muted group-data-[active=true]:text-foreground font-mono text-xs tracking-[0.14em] uppercase transition-colors duration-500">
            {chapter.number} {chapter.title}
          </span>
        </p>
      ))}
    </div>
  );
}
