import { Check } from "lucide-react";
import { Fragment, type ComponentType } from "react";
import type { ProcessVisual } from "@/data/process";
import { highlightPython } from "@/lib/highlight-python";
import { cn } from "@/lib/cn";

/**
 * The four chapter figures. They are drawn with markup only and show one real example: the chat
 * assistant on this site (its brief, its architecture, a trimmed excerpt of its retrieval code,
 * and its readiness check). Each is complete by default; the pinned timeline in
 * `process-timeline.ts` finds the `data-*` hooks below and plays them in. Elements that GSAP
 * animates carry no Tailwind transform utilities, since those would fight GSAP's inline styles.
 */

/* ------------------------------------------------------------------ 01 Understand */

const BRIEF = [
  { label: "Goal", value: "Answer questions about me, at any hour." },
  { label: "For", value: "Recruiters, clients and collaborators." },
  { label: "Limits", value: "mark", rest: ", free-tier hosting, low running cost." },
  { label: "Not doing", value: "Open-ended chat. Guessing an answer." },
  { label: "Done when", value: "Every answer can point to its source." },
] as const;

function UnderstandVisual() {
  return (
    <div className="flex size-full flex-col justify-center px-5 py-4 sm:px-9">
      <p
        data-u-row
        className="font-display text-3xl leading-none tracking-tight sm:text-4xl"
      >
        Chat assistant, <em className="text-accent">brief</em>
      </p>
      <dl className="mt-4 sm:mt-5">
        {BRIEF.map((row) => (
          <div
            key={row.label}
            data-u-row
            className="border-border grid grid-cols-[5.5rem_1fr] gap-3 border-t py-2.5 sm:grid-cols-[7rem_1fr] sm:py-3"
          >
            <dt className="text-muted pt-0.5 font-mono text-xs tracking-[0.14em] uppercase">
              {row.label}
            </dt>
            <dd className="text-sm leading-snug sm:text-base">
              {row.value === "mark" ? (
                <>
                  <span className="relative inline-block">
                    Only my own facts
                    <span
                      data-u-mark
                      aria-hidden
                      className="bg-accent absolute -bottom-0.5 left-0 h-[2px] w-full"
                    />
                  </span>
                  {row.rest}
                </>
              ) : (
                row.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ------------------------------------------------------------------ 02 Design */

const FLOW = [
  { name: "Browser", sub: "Chat panel" },
  { name: "Next.js", sub: "Vercel" },
  { name: "FastAPI", sub: "Render" },
  { name: "Postgres", sub: "Neon, pgvector" },
] as const;

const SCHEMA = [
  ["id", "bigint"],
  ["source", "text"],
  ["content", "text"],
  ["embedding", "vector(1536)"],
] as const;

function DesignVisual() {
  return (
    <div className="flex size-full flex-col justify-center gap-4 px-5 py-4 sm:gap-5 sm:px-9">
      <div className="flex items-stretch gap-1.5 sm:gap-2">
        {FLOW.map((node, i) => (
          <Fragment key={node.name}>
            <div
              data-d-box
              className="border-border-strong bg-surface min-w-0 flex-1 rounded-lg border px-2 py-2.5 sm:px-3"
            >
              <p className="font-mono text-xs tracking-[0.08em] uppercase sm:text-[13px]">
                {node.name}
              </p>
              <p className="text-muted mt-0.5 truncate font-mono text-xs">{node.sub}</p>
            </div>
            {i < FLOW.length - 1 ? (
              <svg
                aria-hidden
                viewBox="0 0 24 10"
                preserveAspectRatio="none"
                className="text-accent h-3 w-3 shrink-0 self-center sm:w-5"
              >
                <path
                  data-d-arrow
                  d="M0 5 H22 M18 1.5 L23 5 L18 8.5"
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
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

      <div className="border-border-strong bg-surface overflow-hidden rounded-lg border">
        <p
          data-d-row
          className="border-border bg-foreground/[0.04] border-b px-3 py-2 font-mono text-xs tracking-[0.08em] sm:text-[13px]"
        >
          document_chunks
        </p>
        {SCHEMA.map(([name, type]) => (
          <p
            key={name}
            data-d-row
            className={cn(
              "border-border flex justify-between gap-3 border-b px-3 py-1.5 font-mono text-xs last:border-b-0 sm:text-[13px]",
              name === "embedding" && "text-accent",
            )}
          >
            <span>{name}</span>
            <span className={name === "embedding" ? "" : "text-muted"}>{type}</span>
          </p>
        ))}
      </div>

      <p
        data-d-note
        className="border-accent text-muted border-l-2 pl-3 font-mono text-xs leading-relaxed sm:text-[13px]"
      >
        <span className="text-foreground">distance &le; 0.80</span> use the passage.
        <br />
        Otherwise: &ldquo;I don&rsquo;t have that information.&rdquo;
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ 03 Build */

const CODE_LINES = [
  "distance = DocumentChunk.embedding.cosine_distance(vector)",
  "rows = await session.execute(",
  '    select(DocumentChunk.content, distance.label("distance"))',
  "    .order_by(distance)",
  "    .limit(fetch_k)",
  ")",
  "# too far from the question? leave it out",
  "close = [r for r in rows if r.distance <= max_distance]",
  "if not close:",
  '    return "I don\'t have that information."',
] as const;

const DISTANCES = [
  ["relevant", "0.34 to 0.64"],
  ["off-topic", "0.89 and up"],
  ["cutoff", "0.80"],
] as const;

function BuildVisual() {
  return (
    <div className="flex size-full flex-col justify-center gap-3 px-4 py-4 sm:px-7">
      <div className="on-dark overflow-hidden rounded-xl border border-white/10 bg-[#0c0c0e] text-[#e7e2d9]">
        <div className="flex items-center gap-3 border-b border-white/10 px-3 py-2">
          <span aria-hidden className="flex gap-1.5">
            <span className="size-2 rounded-full bg-white/20" />
            <span className="size-2 rounded-full bg-white/20" />
            <span className="size-2 rounded-full bg-white/20" />
          </span>
          <span className="truncate font-mono text-xs text-white/60">
            rag.py <span className="text-white/60">(trimmed)</span>
          </span>
        </div>
        <pre className="overflow-x-auto py-3 font-mono text-xs leading-6">
          <code>
            {CODE_LINES.map((line, i) => (
              <span key={i} data-b-line className="block px-3 whitespace-pre">
                <span
                  aria-hidden
                  className="mr-3 inline-block w-4 text-right text-white/50"
                >
                  {i + 1}
                </span>
                {highlightPython(line)}
              </span>
            ))}
            <span data-b-caret aria-hidden className="block px-3">
              <span className="mr-3 inline-block w-4" />
              <span className="bg-accent inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse" />
            </span>
          </code>
        </pre>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        {DISTANCES.map(([label, value]) => (
          <div
            key={label}
            data-b-stat
            className="border-border bg-surface rounded-lg border px-2.5 py-2"
          >
            <dt className="text-muted font-mono text-xs tracking-[0.1em] uppercase">
              {label}
            </dt>
            <dd
              className={cn(
                "mt-0.5 font-mono text-xs sm:text-[13px]",
                label === "cutoff" && "text-accent",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ------------------------------------------------------------------ 04 Ship */

const STEPS = [
  "web build on Vercel",
  "api image on Render",
  "GET /health/ready 200",
] as const;

function ShipVisual() {
  return (
    <div className="flex size-full flex-col justify-center gap-3 px-4 py-4 sm:px-7">
      <div className="on-dark overflow-x-auto rounded-xl border border-white/10 bg-[#0c0c0e] p-3 font-mono text-xs leading-6 text-[#e7e2d9] sm:p-4 sm:text-[13px] sm:leading-7">
        <p data-s-step className="text-white/60">
          <span className="text-accent">$</span> git push origin main
        </p>
        {STEPS.map((step) => (
          <p key={step} data-s-step className="flex items-center gap-2">
            <span
              data-s-check
              className="bg-accent inline-flex size-4 items-center justify-center rounded-full text-black"
            >
              <Check aria-hidden className="size-3" strokeWidth={3} />
            </span>
            {step}
          </p>
        ))}
        <p data-s-json className="mt-2 whitespace-pre text-white/70">
          {"{ "}
          <span className="text-[#9cdcfe]">&quot;database&quot;</span>: &quot;ok&quot;,
        </p>
        <p data-s-json className="whitespace-pre text-white/70">
          {"  "}
          <span className="text-[#9cdcfe]">&quot;knowledge_chunks&quot;</span>:{" "}
          <span data-s-count className="text-[#b5cea8] tabular-nums">
            46
          </span>
          ,
        </p>
        <p data-s-json className="whitespace-pre text-white/70">
          {"  "}
          <span className="text-[#9cdcfe]">&quot;status&quot;</span>:{" "}
          <span className="text-accent">&quot;ready&quot;</span>
          {" }"}
        </p>
      </div>

      <div
        data-s-live
        className="border-border bg-surface flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2.5"
      >
        <span className="flex items-center gap-2 font-mono text-xs tracking-[0.1em] sm:text-[13px]">
          <span aria-hidden className="bg-accent size-1.5 rounded-full" />
          devmanjeet.in
        </span>
        <span className="text-muted font-mono text-xs">
          Free tier sleeps: the first message shows a waking-up note
        </span>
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
