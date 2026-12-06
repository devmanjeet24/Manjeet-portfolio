/**
 * Skill categories shown in the Skills section.
 */

export interface Skill {
  name: string;
  /** Key resolved to an icon in the UI layer. */
  iconKey: string;
  /** Optional proficiency, 1-5. */
  level?: 1 | 2 | 3 | 4 | 5;
}

export interface SkillCategory {
  id: string;
  title: string;
  /** Short name for the filter chips (defaults to `title`). */
  label?: string;
  skills: Skill[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: "frontend",
    title: "Frontend",
    skills: [
      { name: "React", iconKey: "react" },
      { name: "Next.js", iconKey: "nextjs" },
      { name: "React Native", iconKey: "react" },
      { name: "Flutter", iconKey: "flutter" },
      { name: "Dart", iconKey: "dart" },
      { name: "Expo", iconKey: "expo" },
      { name: "TypeScript", iconKey: "typescript" },
      { name: "JavaScript", iconKey: "javascript" },
      { name: "Redux", iconKey: "redux" },
      { name: "Tailwind CSS", iconKey: "tailwind" },
    ],
  },
  {
    id: "backend",
    title: "Backend",
    skills: [
      { name: "Node.js", iconKey: "nodejs" },
      { name: "Express", iconKey: "express" },
      { name: "REST APIs", iconKey: "api" },
      { name: "Python", iconKey: "python" },
      { name: "FastAPI", iconKey: "fastapi" },
    ],
  },
  {
    id: "database",
    title: "Database",
    skills: [
      { name: "PostgreSQL", iconKey: "postgresql" },
      { name: "Supabase", iconKey: "supabase" },
      { name: "Redis", iconKey: "redis" },
      { name: "pgvector", iconKey: "vector-db" },
    ],
  },
  {
    id: "ai-ml",
    title: "AI / ML",
    label: "AI/ML",
    skills: [
      { name: "OpenAI API", iconKey: "llm" },
      { name: "RAG", iconKey: "rag" },
      { name: "Embeddings", iconKey: "embeddings" },
      { name: "Vector Search", iconKey: "vector-db" },
    ],
  },
  {
    id: "devops-tools",
    title: "DevOps & Tools",
    label: "Tools",
    skills: [
      { name: "Git", iconKey: "git" },
      { name: "GitHub", iconKey: "github" },
      { name: "Docker", iconKey: "docker" },
      { name: "Vercel", iconKey: "vercel" },
      { name: "EAS", iconKey: "expo" },
      { name: "Sentry", iconKey: "sentry" },
      { name: "RevenueCat", iconKey: "revenuecat" },
      { name: "Cursor", iconKey: "ai-tool" },
      { name: "Claude Code", iconKey: "ai-tool" },
    ],
  },
];
