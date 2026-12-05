/**
 * The "How I build" section: four chapters, in order, told through one real example: the chat
 * assistant on this site. Text here is also what screen readers get.
 */

export type ProcessVisual = "understand" | "design" | "build" | "ship";

export interface ProcessChapter {
  id: ProcessVisual;
  /** "01" to "04". */
  number: string;
  title: string;
  /** Two short lines. */
  description: string;
  /** What this step hands to the next one. */
  output: string;
  /** Short, plain list of what I use. */
  tools: string;
  /** Small caption on the figure, right side. */
  caption: string;
}

export const processIntro =
  "One real example: how the chat assistant on this site went from an idea to a live feature.";

export const processChapters: readonly ProcessChapter[] = [
  {
    id: "understand",
    number: "01",
    title: "Understand",
    description:
      "Before any code I write down who it is for, what it must do and what it must not do. Here: answer questions about me, only from facts I wrote myself.",
    output: "A one-page brief",
    tools: "Notes, user flows",
    caption: "brief.md",
  },
  {
    id: "design",
    number: "02",
    title: "Design",
    description:
      "Sketch the moving parts and the data before building them. One rule shaped the rest: if nothing in the knowledge base is close enough, say so.",
    output: "Architecture and schema",
    tools: "System design, PostgreSQL",
    caption: "architecture",
  },
  {
    id: "build",
    number: "03",
    title: "Build",
    description:
      "Small, readable pieces. Passages come from pgvector by distance, anything too far away is dropped, and the model only sees what is left.",
    output: "A working feature in the repo",
    tools: "Next.js, FastAPI, pgvector",
    caption: "api/app/services/rag.py",
  },
  {
    id: "ship",
    number: "04",
    title: "Ship",
    description:
      "Web on Vercel, API on Render. I check a readiness endpoint, not only the home page, then fix what real use shows in small releases.",
    output: "A live site with a health check",
    tools: "Vercel, Render, Docker",
    caption: "GET /health/ready",
  },
];
