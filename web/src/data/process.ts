/**
 * The "How I build" section: four chapters, in order. Text here is also what screen readers get.
 */

export type ProcessVisual = "understand" | "design" | "build" | "ship";

export interface ProcessChapter {
  id: ProcessVisual;
  /** "01" to "04". */
  number: string;
  title: string;
  /** Two short lines. */
  description: string;
  /** Three short chips. */
  tech: [string, string, string];
}

export const processChapters: readonly ProcessChapter[] = [
  {
    id: "understand",
    number: "01",
    title: "Understand",
    description:
      "I start with the problem, the people who will use the product and the limits we work within. A short, clear brief beats a long guess.",
    tech: ["User flows", "Requirements", "Constraints"],
  },
  {
    id: "design",
    number: "02",
    title: "Design",
    description:
      "Architecture, data model and a UI plan, sketched before any code is written, so the build has a clear shape from the first commit.",
    tech: ["System design", "PostgreSQL schema", "Wireframes"],
  },
  {
    id: "build",
    number: "03",
    title: "Build",
    description:
      "React and Next.js in front, FastAPI and PostgreSQL behind, with retrieval and language-model features where they actually help.",
    tech: ["Next.js", "FastAPI", "pgvector"],
  },
  {
    id: "ship",
    number: "04",
    title: "Ship",
    description:
      "Deploy to Vercel and Render, keep an eye on logs and errors, then improve the product in small, regular releases.",
    tech: ["Vercel", "Render", "Iterate"],
  },
];
