/**
 * Work history, newest first. Internships, freelance and self-directed work are all valid entries
 * (pick the matching `kind`). Keep 2-3 achievements per entry.
 */

export type ExperienceKind =
  "Full-time" | "Contract" | "Internship" | "Freelance" | "Self-directed" | "Open source";

export interface ExperienceItem {
  company: string;
  role: string;
  /** What kind of engagement this was. Shown as a small tag. */
  kind: ExperienceKind;
  /** Human-readable, e.g. "Jan 2024 - Present". */
  period: string;
  /** Still going on: the period is marked as current. */
  current?: boolean;
  location?: string;
  /** One or two sentences. */
  description: string;
  /** The first three are shown. */
  achievements: string[];
  tech: string[];
}

export const experience: ExperienceItem[] = [
  {
    company: "Excellence Technosoft Pvt. Ltd.",
    role: "Junior Full-Stack Developer",
    kind: "Full-time",
    period: "Mar 2026 - Present",
    current: true,
    location: "Noida, Sector 8",
    description:
      "Building web and mobile app features, the backend APIs behind them, and AI-powered functionality.",
    achievements: [
      "Built and maintained web and mobile features with React Native, Expo and TypeScript",
      "Developed backend APIs, authentication flows and database operations with Node.js and Supabase (PostgreSQL)",
      "Integrated OpenAI APIs and implemented RAG for context-aware, AI-driven features",
    ],
    tech: ["React Native", "Expo", "TypeScript", "Node.js", "Supabase", "OpenAI"],
  },
];
