import { Check } from "lucide-react";
import { Fragment, useId, type ComponentType, type ReactNode } from "react";
import type { ProcessVisual } from "@/data/process";
import { highlightPython } from "@/lib/highlight-python";
import { cn } from "@/lib/cn";

/**
 * The four chapter visuals, drawn with markup only (no images). Each one is shown fully drawn by
 * default; the pinned timeline in `process-timeline.ts` finds the `data-*` hooks below and plays
 * them in from nothing. Elements that GSAP animates never carry Tailwind transform utilities
 * (those would fight with GSAP's inline transform): they sit inside plain wrappers instead.
 */

/* ------------------------------------------------------------------ 01 Understand */

const NOTES = [
  { label: "Users", x: 17, y: 28 },
  { label: "Problem", x: 50, y: 28 },
  { label: "Limits", x: 83, y: 28 },
  { label: "Goals", x: 33, y: 72 },
  { label: "Scope", x: 67, y: 72 },
] as const;

/** Connectors between note centres, in a 400 x 300 drawing space (x% * 4, y% * 3). */
const LINKS = [
  "M68 84 L200 84",
  "M200 84 L332 84",
  "M68 84 L133 216",
  "M200 84 L133 216",
  "M200 84 L267 216",
  "M332 84 L267 216",
  "M133 216 L267 216",
] as const;

function UnderstandVisual() {
  const uid = useId().replace(/:/g, "");
  return (
    <div className="relative size-full">
      <svg
        aria-hidden
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
      >
        <defs>
          {LINKS.map((d, i) => (
            <mask key={d} id={`${uid}-m${i}`} maskUnits="userSpaceOnUse">
              <rect width="400" height="300" fill="black" />
              <path
                data-u-mask
                d={d}
                pathLength={1}
                fill="none"
                stroke="white"
                strokeWidth="10"
                strokeDasharray={1}
                strokeDashoffset={0}
              />
            </mask>
          ))}
        </defs>
        {LINKS.map((d, i) => (
          <path
            key={d}
            d={d}
            fill="none"
            className="pc-text"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="0.1 9"
            mask={`url(#${uid}-m${i})`}
          />
        ))}
      </svg>
      {NOTES.map((note) => (
        <div
          key={note.label}
          className="absolute w-[27%] -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${note.x}%`, top: `${note.y}%` }}
        >
          <div data-u-card className="pc-border bg-surface rounded-lg border p-2 sm:p-3">
            <p className="font-mono text-xs tracking-[0.14em] uppercase">{note.label}</p>
            <span
              aria-hidden
              className="bg-foreground/15 mt-2 block h-1.5 w-4/5 rounded"
            />
            <span
              aria-hidden
              className="bg-foreground/10 mt-1.5 block h-1.5 w-3/5 rounded"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ 02 Design */

const ARCH = [
  { label: "Next.js", short: "Web" },
  { label: "FastAPI", short: "API" },
  { label: "Postgres", short: "DB" },
  { label: "LLM", short: "LLM" },
] as const;

const BARS = [38, 62, 48, 80, 58, 92, 70] as const;

/** A grey, dashed placeholder box; its coloured `fill` is drawn over it by the timeline. */
function Wire({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "border-border-strong bg-foreground/[0.04] relative rounded-md border border-dashed",
        className,
      )}
    >
      {children}
    </div>
  );
}

function DesignVisual() {
  return (
    <div className="flex size-full flex-col gap-3 p-3 sm:p-5">
      {/* Wireframe that fills in to a small dashboard */}
      <div className="grid min-h-0 flex-[3] grid-cols-[20%_1fr] gap-2">
        <Wire>
          <div
            data-d-fill
            className="pc-bg pc-border absolute inset-0 rounded-md border p-2"
          >
            <span className="pc-solid block h-1.5 w-3/5 rounded" />
            <span className="bg-foreground/25 mt-2 block h-1.5 w-4/5 rounded" />
            <span className="bg-foreground/25 mt-1.5 block h-1.5 w-2/3 rounded" />
          </div>
        </Wire>
        <div className="grid min-h-0 grid-rows-[18%_26%_1fr] gap-2">
          <Wire>
            <div
              data-d-fill
              className="bg-surface-glass border-border-strong absolute inset-0 flex items-center justify-between rounded-md border px-2"
            >
              <span className="font-mono text-xs tracking-[0.14em] uppercase">
                Overview
              </span>
              <span aria-hidden className="pc-solid size-2 rounded-full" />
            </div>
          </Wire>
          <div className="grid grid-cols-3 gap-2">
            {[
              ["128", "Users"],
              ["4.8", "Score"],
              ["32", "Tasks"],
            ].map(([value, label]) => (
              <Wire key={label}>
                <div
                  data-d-fill
                  className="pc-border bg-surface-glass absolute inset-0 flex flex-col justify-center rounded-md border px-2"
                >
                  <span className="font-display text-lg leading-none sm:text-2xl">
                    {value}
                  </span>
                  <span className="text-muted mt-1 font-mono text-xs">{label}</span>
                </div>
              </Wire>
            ))}
          </div>
          <Wire>
            <div
              data-d-fill
              className="bg-surface-glass border-border-strong absolute inset-0 flex items-end gap-1.5 rounded-md border p-2"
            >
              {BARS.map((h, i) => (
                <span
                  key={i}
                  data-d-bar
                  className="pc-solid flex-1 rounded-sm"
                  style={{ height: `${h}%`, opacity: 0.35 + (h / 100) * 0.65 }}
                />
              ))}
            </div>
          </Wire>
        </div>
      </div>

      {/* Architecture: boxes and arrows drawn one after another */}
      <div className="flex min-h-0 flex-[1.2] items-center gap-1 sm:gap-2">
        {ARCH.map((box, i) => (
          <Fragment key={box.label}>
            <div
              data-d-box
              className="pc-border bg-surface-glass rounded-lg border px-2 py-2.5 text-center font-mono text-xs tracking-[0.1em] uppercase backdrop-blur-md sm:px-3"
            >
              <span className="sm:hidden">{box.short}</span>
              <span className="hidden sm:inline">{box.label}</span>
            </div>
            {i < ARCH.length - 1 ? (
              <svg
                aria-hidden
                viewBox="0 0 40 10"
                preserveAspectRatio="none"
                className="pc-text h-3 min-w-3 flex-1"
              >
                <path
                  data-d-arrow
                  d="M0 5 H37 M32 1 L38 5 L32 9"
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={1}
                  strokeDashoffset={0}
                />
              </svg>
            ) : null}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 03 Build */

const CODE_LINES = [
  "# retrieve, then answer",
  "class Chat(BaseModel):",
  "    q: str",
  '@app.post("/chat")',
  "async def chat(req: Chat):",
  "    docs = await search(req.q)",
  '    ctx = "\\n".join(docs)',
  "    reply = await llm(req.q, ctx)",
  '    return {"reply": reply}',
] as const;

const FLOATERS = [
  { label: "FastAPI", pos: "right-4 top-16", depth: 14 },
  { label: "pgvector", pos: "right-8 top-1/2", depth: 22 },
  { label: "OpenAI", pos: "right-3 bottom-8", depth: 10 },
] as const;

function BuildVisual() {
  return (
    <div className="relative size-full p-3 sm:p-6">
      <div className="flex size-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0c0c0e] text-[#e7e2d9]">
        <div className="flex items-center gap-3 border-b border-white/10 px-3 py-2">
          <span aria-hidden className="flex gap-1.5">
            <span className="size-2 rounded-full bg-[#ff5f57]" />
            <span className="size-2 rounded-full bg-[#febc2e]" />
            <span className="size-2 rounded-full bg-[#28c840]" />
          </span>
          <span className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-xs text-white/80">
            main.py
          </span>
          <span className="hidden font-mono text-xs text-white/40 sm:inline">rag.py</span>
        </div>
        <pre className="min-h-0 flex-1 overflow-hidden py-3 font-mono text-xs leading-6">
          <code>
            {CODE_LINES.map((line, i) => (
              <span key={i} data-b-line className="block px-3">
                <span
                  aria-hidden
                  className="mr-3 inline-block w-3 text-right text-white/25"
                >
                  {i + 1}
                </span>
                {highlightPython(line)}
              </span>
            ))}
          </code>
        </pre>
      </div>
      {FLOATERS.map((chip) => (
        <div
          key={chip.label}
          data-depth={chip.depth}
          className={cn("absolute hidden sm:block", chip.pos)}
        >
          <div data-b-float>
            <span
              data-b-chip
              className="pc-border bg-surface-glass inline-flex rounded-full border px-3 py-1 font-mono text-xs tracking-wider uppercase backdrop-blur-md"
            >
              {chip.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ 04 Ship */

const STEPS = ["build", "tests", "deployed"] as const;

function ShipVisual() {
  return (
    <div className="flex size-full flex-col justify-center gap-3 p-4 sm:gap-5 sm:p-8">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0c0c0e] p-3 font-mono text-xs leading-6 text-[#e7e2d9] sm:p-5 sm:text-sm sm:leading-7">
        <p data-s-step className="text-white/60">
          <span className="pc-text">$</span> git push origin main
        </p>
        {STEPS.map((step) => (
          <p key={step} data-s-step className="flex items-center gap-2">
            <span
              data-s-check
              className="pc-solid inline-flex size-4 items-center justify-center rounded-full text-black"
            >
              <Check aria-hidden className="size-3" strokeWidth={3} />
            </span>
            {step}
          </p>
        ))}
        <div className="mt-3 flex items-center gap-3">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <span data-s-bar className="pc-solid block h-full w-full rounded-full" />
          </span>
          <span data-s-pct className="w-10 text-right text-white/70 tabular-nums">
            100%
          </span>
        </div>
      </div>

      <div
        data-s-browser
        className="border-border-strong bg-surface-glass overflow-hidden rounded-xl border backdrop-blur-md"
      >
        <div className="border-border flex items-center gap-2 border-b px-3 py-2">
          <span aria-hidden className="flex gap-1.5">
            <span className="bg-foreground/20 size-2 rounded-full" />
            <span className="bg-foreground/20 size-2 rounded-full" />
            <span className="bg-foreground/20 size-2 rounded-full" />
          </span>
          <span className="bg-foreground/10 text-muted truncate rounded-full px-2.5 py-0.5 font-mono text-xs">
            app.example.com
          </span>
        </div>
        <div className="space-y-2 p-3 sm:space-y-3 sm:p-5">
          <span className="bg-foreground/20 block h-2 w-2/5 rounded" />
          <span className="bg-foreground/10 block h-2 w-4/5 rounded" />
          <span className="bg-foreground/10 block h-2 w-3/5 rounded sm:hidden" />
          <span className="bg-foreground/10 hidden h-2 w-3/5 rounded sm:block" />
          <span className="bg-foreground/10 hidden h-2 w-2/3 rounded sm:block" />
          <span
            data-s-live
            className="pc-border pc-bg pc-text mt-1 inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-xs tracking-[0.14em] uppercase"
          >
            <span aria-hidden className="pc-solid size-1.5 rounded-full" />
            Live
          </span>
        </div>
      </div>
    </div>
  );
}

export const PROCESS_VISUALS: Record<ProcessVisual, ComponentType> = {
  understand: UnderstandVisual,
  design: DesignVisual,
  build: BuildVisual,
  ship: ShipVisual,
};
