/**
 * Personal info used across Home, About, Resume and Contact.
 */

export interface SocialLink {
  label: string;
  url: string;
  /** Matches an icon key handled in the UI layer. */
  icon: "github" | "linkedin" | "twitter" | "mail";
}

export interface Profile {
  name: string;
  role: string;
  tagline: string;
  shortBio: string;
  longBio: string[];
  location: string;
  email: string;
  socials: SocialLink[];
  /** Path under /public or an absolute URL. */
  resumeUrl: string;
  /** Neutral, non-promotional status line. */
  availability: string;
  /** Hero, top-left label. Sentences separated by periods. */
  heroRoleLine: string;
  /** Hero, vertical list on the left (desktop). */
  focusAreas: string[];
  /** Hero, small caption above the name. */
  heroCaption: string;
  /** Hero, one or two lines under the name. */
  heroDescription: string;
  /** Hero, slow marquee strip along the bottom. */
  marquee: string[];
  /** About: counted-up numbers. The technology count is taken from skills.ts. */
  stats: { monthsOfExperience: number; projectsShipped: number };
  /** About: the "Currently" card. */
  currently: { building: string; learning: string };
  /** Resume section: 3-4 short bullets next to the preview. */
  resumeHighlights: string[];
  /** Home: one sentence in your own words, shown large between Skills and Projects. */
  statement: string;
  /** Home, under the statement: three short principles, each with one plain sentence of proof. */
  principles: readonly {
    title: string;
    text: string;
    /** One short, checkable fact from this very site. */
    proof: string;
  }[];
  /** Contact section: one short, honest line about how fast you answer. */
  responseTime: string;
}

export const profile: Profile = {
  name: "Manjeet Singh",
  role: "AI Full-Stack Developer",
  tagline: "I build web and mobile apps, and the AI features that make them smarter.",
  shortBio:
    "AI full-stack developer from Delhi. I build web and mobile apps with React, React Native, Node.js and Supabase, and add retrieval-based AI features on top.",
  longBio: [
    "I'm a full-stack developer based in Delhi, India. I work with React, Next.js, React Native, Node.js and TypeScript, and I like owning a feature from the database to the screen.",
    "Right now I work as a junior full-stack developer on web and mobile products: APIs, authentication, PostgreSQL on Supabase, in-app subscriptions and release workflows. I also integrate OpenAI APIs and build retrieval-augmented generation (RAG) features with embeddings and pgvector.",
    "I'm studying for an MCA while I work, and most of what I know comes from building things end to end.",
  ],
  location: "Dwarka, Delhi, India",
  email: "manjeet9871124@gmail.com",
  socials: [
    { label: "GitHub", url: "https://github.com/devmanjeet24", icon: "github" },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/devmanjeet/",
      icon: "linkedin",
    },
    { label: "Twitter", url: "https://x.com/manjeetsin9350", icon: "twitter" },
  ],
  resumeUrl: "/resume.pdf",
  availability: "Open to interesting conversations and collaborations.",
  heroRoleLine: "Full-stack. Mobile. AI.",
  focusAreas: ["Web and mobile apps", "RAG and AI features", "Backend and APIs"],
  heroCaption: "Web, mobile and AI features",
  heroDescription:
    "I build web and mobile apps with React, Node.js and Supabase, and add AI features like semantic search and chat on top.",
  marquee: [
    "Full-stack development",
    "React and React Native",
    "Node.js and APIs",
    "PostgreSQL and Supabase",
    "RAG and embeddings",
    "OpenAI integrations",
  ],
  stats: { monthsOfExperience: 8, projectsShipped: 2 },
  currently: {
    building: "AI-powered apps with RAG, pgvector and Supabase.",
    learning: "FastAPI and deeper backend design, alongside my MCA.",
  },
  resumeHighlights: [
    "Junior full-stack developer: React Native, Expo, Node.js and TypeScript",
    "Backend APIs, authentication and PostgreSQL on Supabase",
    "OpenAI integrations and RAG with embeddings and pgvector",
    "Release workflows with Vercel and EAS, subscriptions with RevenueCat",
  ],
  statement:
    "I care about code that is easy to read, apps that are fast, and AI features that answer from real data instead of guessing.",
  principles: [
    {
      title: "Code that reads well",
      text: "Code is read many more times than it is written. I pick clear names, keep functions short, and write for the next person to open the file, who is often me, months later.",
      proof: "Strict TypeScript, no any",
    },
    {
      title: "Fast by default",
      text: "Speed is part of the design, not a clean-up job at the end. Pages render on the server, heavy code loads only when it is needed, and I measure before I optimise.",
      proof: "Server components first",
    },
    {
      title: "AI that stays honest",
      text: "An assistant that makes things up is worse than none. Mine answers only from my own notes, and says so plainly when it cannot find the answer.",
      proof: "RAG with a 0.80 distance cutoff",
    },
  ],
  responseTime: "Usually replies within one or two working days.",
};
