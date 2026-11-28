"use client";

import type { ReactNode } from "react";

/** Lightweight markdown for chat answers: bold, italic, code, links, lists. */
export function ChatMarkdown({ text }: { text: string }) {
  if (!text) return null;
  const blocks = text.split(/\n\n+/);
  return (
    <div className="space-y-2 text-[13px] leading-relaxed md:text-sm">
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (/^```/.test(trimmed)) {
          const inner = trimmed.replace(/^```[\w-]*\n?/, "").replace(/\n?```$/, "");
          return (
            <pre
              key={i}
              className="border-border bg-background/70 overflow-x-auto rounded-xl border p-3 font-mono text-[11px]"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = trimmed.split("\n");
        const isList = lines.every((l) => /^[-*]\s+/.test(l.trim()) || l.trim() === "");
        if (isList) {
          return (
            <ul key={i} className="list-disc space-y-1 pl-4">
              {lines
                .filter((l) => l.trim())
                .map((line, j) => (
                  <li key={j}>{renderInline(line.replace(/^[-*]\s+/, ""))}</li>
                ))}
            </ul>
          );
        }

        return (
          <p key={i} className="whitespace-pre-wrap">
            {renderInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((token, i) => {
    if (!token) return null;
    if (token.startsWith("`") && token.endsWith("`") && token.length > 2) {
      return (
        <code
          key={i}
          className="bg-foreground/8 rounded px-1 py-0.5 font-mono text-[11px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return <strong key={i}>{token.slice(2, -2)}</strong>;
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return <em key={i}>{token.slice(1, -1)}</em>;
    }
    const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return (
        <a
          key={i}
          href={link[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline underline-offset-2"
        >
          {link[1]}
        </a>
      );
    }
    return <span key={i}>{token}</span>;
  });
}
