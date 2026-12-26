"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { copyToClipboard } from "@/lib/clipboard";
import { highlightPython } from "@/lib/highlight-python";
import { cn } from "@/lib/cn";

interface CodeBlockProps {
  code: string;
  filename: string;
  /** Small tag in the header, e.g. "FastAPI". */
  label?: string;
  /** Below `lg`, show only the first lines with a button for the rest. */
  collapsible?: boolean;
  className?: string;
}

/** Syntax-highlighted code panel with a copy button. Always dark, in both themes. */
export function CodeBlock({
  code,
  filename,
  label,
  collapsible,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const codeId = useId();
  const collapsed = collapsible && !expanded;
  const timer = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    if (!(await copyToClipboard(code))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <figure
      className={cn(
        "on-dark overflow-hidden rounded-2xl border border-white/10 bg-[#0c0c0e] text-[#e7e2d9]",
        className,
      )}
    >
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
        <span className="flex min-w-0 items-center gap-3 font-mono text-xs tracking-[0.14em] uppercase">
          <span aria-hidden className="flex gap-1.5">
            <span className="size-2 rounded-full bg-white/20" />
            <span className="size-2 rounded-full bg-white/20" />
            <span className="size-2 rounded-full bg-white/20" />
          </span>
          <span className="truncate text-white/60 normal-case">{filename}</span>
          {label ? <span className="text-accent hidden sm:inline">{label}</span> : null}
        </span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 font-mono text-xs tracking-[0.14em] text-white/70 uppercase transition-colors hover:border-white/40 hover:text-white"
        >
          {copied ? (
            <Check aria-hidden className="size-3.5 text-emerald-400" />
          ) : (
            <Copy aria-hidden className="size-3.5" />
          )}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </figcaption>
      <pre
        id={codeId}
        className={cn(
          "overflow-x-auto p-4 font-mono text-[12px] leading-relaxed md:text-[13px]",
          collapsed &&
            "max-lg:max-h-60 max-lg:overflow-y-hidden max-lg:[mask-image:linear-gradient(to_bottom,#000_60%,transparent)]",
        )}
      >
        <code>{highlightPython(code)}</code>
      </pre>
      {collapsible ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          aria-controls={codeId}
          className="w-full border-t border-white/10 py-3 font-mono text-xs tracking-[0.14em] text-white/70 uppercase transition-colors hover:text-white lg:hidden"
        >
          {expanded ? "Show less" : "Show all code"}
        </button>
      ) : null}
    </figure>
  );
}
