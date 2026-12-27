/**
 * REPLACE WITH REAL DATA
 * Kinnli Admin Portal, Kinnli Mobile App and AI Meeting Tracker are real. The other projects are
 * placeholders: titles, text and links are fictional.
 *
 * Images: leave `image` out and the site draws a generated mock screenshot. When you have a
 * real screenshot, put it in public/images/projects/ and set `image` to its path.
 */

export type ProjectKind = "full-stack" | "frontend" | "ai";

/** "personal" = built on my own; "work" = built for a job or a client. */
export type ProjectOrigin = "personal" | "work";

export interface Project {
  slug: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  tech: string[];
  githubUrl?: string;
  liveUrl?: string;
  /** Screenshot path under /public (e.g. "/images/projects/shop.jpg"). Optional. */
  image?: string;
  featured: boolean;
  year: number;
  category:
    | "Web App"
    | "E-commerce"
    | "SaaS"
    | "Dashboard"
    | "Social"
    | "AI Tool"
    | "Mobile App"
    | "Admin Portal";
  /** Which tab of the Projects section it belongs to. */
  origin: ProjectOrigin;
  /** Which filter chips the project appears under. */
  kinds: ProjectKind[];
  /** Built with the MERN stack: gets a "MERN" badge. */
  mern: boolean;
  /** Stack badge for a project that is not MERN, e.g. "React + Flask". */
  stack?: { label: string; title: string };
  highlights: string[];
  // ---- Detail page (/projects/[slug]) ----
  /** Your part in it, e.g. "Full-stack developer". */
  role: string;
  /** "The problem": what was wrong before this existed. */
  problem: string;
  /** "My approach": how you went about it. */
  approach: string;
  /** "Key features": shown as a checklist. */
  features: string[];
  /** "Challenges & learnings". */
  challenges: { title: string; text: string }[];
  /** Extra screenshots (paths under /public). Optional: generated mocks are shown until set. */
  gallery?: string[];
}

export const projects: Project[] = [
  {
    slug: "kinnli-admin-portal",
    origin: "work",
    title: "Kinnli Admin Portal",
    shortDescription:
      "A custom admin portal to manage the content and users of a week-by-week pregnancy and birth-preparation app.",
    longDescription:
      "Kinnli guides expecting parents through pregnancy with structured lessons they can read or listen to. The admin portal manages content, onboarding, users and promotions from one place without code changes.",
    tech: [
      "React",
      "Node.js",
      "Express.js",
      "Supabase",
      "ElevenLabs",
      "Quill",
      "Font Awesome",
      "Google Sheets/Drive sync",
    ],
    featured: true,
    year: 2026,
    category: "Admin Portal",
    kinds: ["full-stack"],
    mern: false,
    stack: {
      label: "React + Node.js",
      title: "Built with React, Node.js, Express.js and Supabase",
    },
    image: "/images/projects/kinnli-admin-portal/dashboard.webp",
    gallery: [
      "/images/projects/kinnli-admin-portal/content.webp",
      "/images/projects/kinnli-admin-portal/baby-size.webp",
      "/images/projects/kinnli-admin-portal/app-tour.webp",
      "/images/projects/kinnli-admin-portal/whats-new.webp",
      "/images/projects/kinnli-admin-portal/customers.webp",
      "/images/projects/kinnli-admin-portal/settings.webp",
      "/images/projects/kinnli-admin-portal/sign-in.webp",
    ],
    role: "Full Stack Developer",
    problem:
      "Pregnancy information is overwhelming, often contradictory and rarely matched to the parent's current stage. Managing hundreds of lessons, audio files and weekly data by hand is slow and error-prone.",
    approach:
      "I organised content as Topics, Modules and Lessons, mapped to pregnancy weeks, and gave lessons a Read mode and a Listen mode. I made the home feed, baby size data and onboarding editable from the portal, and synced lessons from Google Sheets and Drive to reduce manual entry.",
    features: [
      "Content management for 10 topics, 40+ modules and 270+ lessons",
      "Rich-text editor with separate Read and Listen content",
      "AI voice narration with multiple voice options",
      "Baby size data for weeks 4 to 40 in three themes",
      "User progress tracking, partner invites and CSV export",
      "Promo codes, admin invites and email template with live preview",
    ],
    challenges: [
      {
        title: "Challenge: safe content sync",
        text: "Syncing content without overwriting or restoring lessons edited or deleted in the portal.",
      },
      {
        title: "Challenge: lesson audio at scale",
        text: "Generating and tracking audio for hundreds of lessons.",
      },
      {
        title: "Challenge: API key security",
        text: "Keeping API keys secure on the server side.",
      },
      {
        title: "Learning: structure first",
        text: "Designing the content structure early makes later features easier.",
      },
      {
        title: "Learning: previews and safe defaults",
        text: "Admin tools need previews and safe defaults, because changes reach real users.",
      },
    ],
    highlights: [
      "Lessons with a Read mode and a Listen mode",
      "Admin portal for content, onboarding, users and promotions",
      "Lesson sync from Google Sheets and Drive",
    ],
  },
  {
    slug: "kinnli-mobile-app",
    origin: "work",
    title: "Kinnli Mobile App",
    shortDescription:
      "A week-by-week pregnancy companion with lessons, AI chat, birth planning and personal tools, built for iPhone and Android.",
    longDescription:
      "Kinnli helps expecting parents understand each stage of pregnancy and feel prepared for birth. I built the app from development through store submission, for a client who owns the product.",
    tech: ["React Native", "Supabase", "ElevenLabs", "SMTP email"],
    image: "/images/projects/kinnli-mobile-app/cover.webp",
    gallery: [
      "/images/projects/kinnli-mobile-app/opening-home-ai.webp",
      "/images/projects/kinnli-mobile-app/learn.webp",
      "/images/projects/kinnli-mobile-app/programs-my-stuff.webp",
    ],
    featured: true,
    year: 2026,
    category: "Mobile App",
    kinds: ["full-stack", "ai"],
    mern: false,
    stack: {
      label: "React Native",
      title: "Built with React Native and Supabase for iOS and Android",
    },
    role: "Full Stack Developer (built the app end to end)",
    problem:
      "Parents face too much scattered and conflicting pregnancy information. They need guidance that matches their current week, plus one place for their plans, questions and reminders.",
    approach:
      "I built one React Native codebase for iOS and Android, with Supabase as the backend. Lessons are organised week by week so parents see what is relevant now, and a custom admin portal updates content without code changes. I also handled Apple Developer and Google Play Console setup and submission, age ratings, content setup, and testing with invited testers, which I managed as admin.",
    features: [
      "Week-by-week Learn tab with read and listen modes",
      "AI chat that can also produce a birth plan",
      "Birth plan tools",
      "My Stuff tab for notes, questions and reminders",
      "Invite a secondary parent by email",
      "Light and dark mode",
      "Animated opening experience",
    ],
    challenges: [
      {
        title: "Challenge: a smooth start",
        text: "Removing the white screen between the opening animation and the home screen, so Home loads quickly.",
      },
      {
        title: "Challenge: arranging the lessons",
        text: "Deciding how a large set of lessons should be arranged across weeks, including week 0.",
      },
      {
        title: "Challenge: invitation emails",
        text: "Replacing Twilio with SMTP email for invitations.",
      },
      {
        title: "Learning: startup matters",
        text: "Smooth startup matters as much as the animation itself.",
      },
      {
        title: "Learning: plan content early",
        text: "Content structure needs to be planned early.",
      },
      {
        title: "Learning: shipping is more than code",
        text: "Shipping an app includes store setup, ratings and testing, not only code.",
      },
    ],
    highlights: [
      "One React Native codebase for iOS and Android",
      "AI chat that can also produce a birth plan",
      "Built from development through store submission",
    ],
  },
  {
    slug: "commerce-platform",
    origin: "work",
    title: "Commerce Platform",
    shortDescription:
      "A full-featured storefront with cart, checkout and an admin panel.",
    longDescription:
      "An end-to-end e-commerce platform with product management, secure payments, order tracking and role-based admin tooling. Built for fast page loads and a frictionless checkout.",
    tech: ["React", "Node.js", "Express", "MongoDB", "Stripe"],
    githubUrl: "https://github.com/your-username/commerce-platform",
    liveUrl: "https://example.com/commerce-platform",
    featured: true,
    year: 2025,
    category: "E-commerce",
    kinds: ["full-stack"],
    mern: true,
    role: "Full-stack developer",
    problem:
      "The shop was selling through chat messages and a spreadsheet. Orders got lost, stock counts were wrong, and customers had no way to see where their parcel was.",
    approach:
      "I started with the checkout, since that is where sales are lost, and kept the first version small: products, a cart, card payment and an order list for the owner. Stock and order status came next, once real orders were coming in. The API is a plain Express app on MongoDB, and the cart lives on the server so it survives a refresh.",
    features: [
      "Product catalogue with search and categories",
      "Cart that survives a page refresh",
      "Card payment with order confirmation",
      "Order tracking page for customers",
      "Admin panel for products, stock and orders",
      "Staff accounts with different permissions",
    ],
    challenges: [
      {
        title: "Orders created twice",
        text: "The payment provider can send the same webhook more than once. I stored each event id and made order creation safe to repeat, so a retry never makes a second order.",
      },
      {
        title: "Selling the last item twice",
        text: "Two people could buy the last unit at the same moment. Stock is now reduced in one atomic update that fails when there is not enough left.",
      },
      {
        title: "Slow product pages",
        text: "Listing pages loaded every image at full size. Resized images and pagination cut the first load a lot.",
      },
    ],
    highlights: [
      "Stripe checkout with webhook-driven order fulfilment",
      "Admin dashboard with inventory and sales analytics",
      "JWT auth with role-based access control",
    ],
  },
  {
    slug: "team-workspace",
    origin: "work",
    title: "Team Workspace",
    shortDescription: "Real-time project and task management for small teams.",
    longDescription:
      "A collaborative workspace with boards, comments and live presence. Changes sync instantly across clients using WebSockets.",
    tech: ["Next.js", "TypeScript", "Node.js", "Express", "Socket.IO", "MongoDB"],
    githubUrl: "https://github.com/your-username/team-workspace",
    liveUrl: "https://example.com/team-workspace",
    featured: true,
    year: 2025,
    category: "SaaS",
    kinds: ["full-stack", "frontend"],
    mern: true,
    role: "Full-stack developer",
    problem:
      "Small teams were juggling a chat app, a shared document and a task list, and none of them agreed with the others. People kept asking what was actually being worked on.",
    approach:
      "Boards and cards first, because that is what people open every day. Comments and live presence came after the basics felt solid. Updates travel over WebSockets, and the server is the single source of truth, so two people editing at once never end up with different boards.",
    features: [
      "Boards with drag-and-drop cards",
      "Comments and mentions on every card",
      "Live presence: see who is online and where",
      "Invite links with owner, member and viewer roles",
      "Keyboard shortcuts for common actions",
      "Activity feed for each board",
    ],
    challenges: [
      {
        title: "Edits that overwrite each other",
        text: "Two people moving the same card produced odd results. Each change now carries a version number, and the server rejects an out-of-date one and sends back the latest state.",
      },
      {
        title: "Dropped connections",
        text: "Laptops sleep and Wi-Fi drops. The client reconnects on its own and asks for what it missed, instead of reloading the whole board.",
      },
      {
        title: "Permissions in two places",
        text: "Hiding a button is not security. Every action is checked on the server against the member's role, and the interface only mirrors that.",
      },
    ],
    highlights: [
      "Real-time updates over WebSockets",
      "Drag-and-drop kanban boards",
      "Invite flow with workspace-level permissions",
    ],
  },
  {
    slug: "ai-meeting-tracker",
    origin: "personal",
    title: "AI Meeting Tracker",
    shortDescription:
      "Turns meeting notes or audio into a summary, decisions and action items.",
    longDescription:
      "A team workspace where notes, transcripts or recordings become a summary, decisions and tasks. Meetings can also be scheduled, searched and asked about in plain language.",
    tech: ["React", "Flask", "MongoDB", "Groq", "Tailwind CSS"],
    githubUrl: "https://github.com/devmanjeet24/AI_meeting_tracker",
    liveUrl: "https://ai-meeting-tracker-pi.vercel.app",
    featured: true,
    year: 2026,
    category: "AI Tool",
    kinds: ["ai", "full-stack", "frontend"],
    mern: false,
    stack: { label: "React + Flask", title: "Built with React, Flask and MongoDB" },
    image: "/images/projects/ai-meeting-tracker/dashboard.webp",
    gallery: [
      "/images/projects/ai-meeting-tracker/action-items.webp",
      "/images/projects/ai-meeting-tracker/meeting-history.webp",
      "/images/projects/ai-meeting-tracker/ask-ai.webp",
      "/images/projects/ai-meeting-tracker/my-tasks.webp",
      "/images/projects/ai-meeting-tracker/calendar.webp",
      "/images/projects/ai-meeting-tracker/team.webp",
      "/images/projects/ai-meeting-tracker/profile.webp",
    ],
    role: "Full-stack developer",
    problem:
      "Decisions and tasks get buried in long meeting notes, so finding out who agreed to do what, and by when, means reading everything again.",
    approach:
      "I ask a Groq model for one fixed JSON format: summary, decisions, risks and action items. The Flask API cleans each reply before saving it to MongoDB. Permissions are checked on the server, so members only see meetings they organise or attend.",
    features: [
      "Notes from text, PDF or recorded audio",
      "Summary, decisions, risks and action items",
      "Questions across all your meetings",
      "Drag-and-drop task board",
      "Scheduling with Google Meet links",
      "Team roles and invite links",
    ],
    challenges: [
      {
        title: "AI replies in the wrong shape",
        text: "Unexpected JSON from the model could cause a server error after a meeting was saved. Every reply is now converted to one fixed shape first.",
      },
      {
        title: "Keeping private meetings private",
        text: "A question across meetings must not expose someone else's notes. Access is filtered before the search, so only permitted meetings reach the model.",
      },
      {
        title: "When Google does not respond",
        text: "Creating a Google Meet link can fail or lose its permission. The meeting is still scheduled without a link, and the app explains why.",
      },
    ],
    highlights: [
      "AI summary, decisions and action items from notes or audio",
      "Role-based access checked on the server",
      "Scheduling with Google Meet links",
    ],
  },
  {
    slug: "community-hub",
    origin: "personal",
    title: "Community Hub",
    shortDescription: "A social platform with profiles, posts and threaded discussions.",
    longDescription:
      "A community app featuring profiles, a ranked feed, threaded comments and notifications, designed to stay performant as content grows.",
    tech: ["React", "Node.js", "Express", "MongoDB", "Redis"],
    githubUrl: "https://github.com/your-username/community-hub",
    featured: false,
    year: 2024,
    category: "Social",
    kinds: ["full-stack"],
    mern: true,
    role: "Full-stack developer",
    problem:
      "A growing group lived in a chat that moved too fast. Good answers were buried within a day, and newcomers could not find anything.",
    approach:
      "Profiles, a feed and threaded replies, in that order. The feed is ranked by recent activity, and the busiest queries are cached in Redis so the page stays quick as the content grows. Moderation tools came before launch, not after.",
    features: [
      "Profiles with posts and activity",
      "Ranked feed with infinite scroll",
      "Threaded comments",
      "Notifications with read state",
      "Report and moderation tools",
      "Search across posts and people",
    ],
    challenges: [
      {
        title: "Infinite scroll that stays correct",
        text: "Page numbers break when new posts arrive. I switched to cursor-based pagination, so loading more never repeats or skips a post.",
      },
      {
        title: "Deep comment threads",
        text: 'Loading a thread with hundreds of replies in one go was slow. Replies now load a level at a time, with a "show more" at each branch.',
      },
      {
        title: "A feed that does not repeat itself",
        text: "Caching helped speed, but stale lists confused people. Cache entries are cleared when someone posts or replies.",
      },
    ],
    highlights: [
      "Cursor-based pagination for infinite feeds",
      "Redis caching for hot content",
      "Notification system with read state",
    ],
  },
  {
    slug: "docs-search",
    origin: "personal",
    title: "Docs Search",
    shortDescription:
      "Ask questions about a set of PDFs and get answers that point to the source page.",
    longDescription:
      "A small tool for searching long documents in plain language. Files are split into passages and indexed, and each answer links back to the page it came from.",
    tech: ["Python", "FastAPI", "LangChain", "PostgreSQL", "Next.js"],
    githubUrl: "https://github.com/your-username/docs-search",
    liveUrl: "https://example.com/docs-search",
    featured: false,
    year: 2025,
    category: "AI Tool",
    kinds: ["ai", "full-stack"],
    mern: false,
    role: "Backend and full-stack developer",
    problem:
      "Long PDFs are hard to search. Keyword search misses a page when it uses different words, and people end up skimming a hundred pages for one answer.",
    approach:
      "Split each file into short passages, store them with their page numbers, and find the passages closest in meaning to a question. The answer is built from those passages, and every one links back to its page so it can be checked. FastAPI handles indexing and search, and a small Next.js interface sits on top.",
    features: [
      "Upload PDFs from the browser",
      "Plain-language questions",
      "Answers that cite the file and page",
      "Search limited to one file or all of them",
      "Indexing progress for large files",
      "Works without signing in for a quick try",
    ],
    challenges: [
      {
        title: "Cutting passages in sensible places",
        text: "Splitting every few hundred words broke sentences in half. Splitting on headings and paragraphs first gave much better matches.",
      },
      {
        title: "Trusting the answers",
        text: "A confident wrong answer is worse than none. If no passage is close enough, the tool says so instead of guessing.",
      },
      {
        title: "Slow first upload",
        text: "Indexing a big file blocked the request. It now runs in the background and the page shows progress.",
      },
    ],
    highlights: [
      "Every answer cites the document and page",
      "Upload and index PDFs from the browser",
      "FastAPI backend with a Next.js interface",
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** The project after this one in the list (wraps around to the first). */
export function getNextProject(slug: string): Project | undefined {
  const i = projects.findIndex((p) => p.slug === slug);
  if (i === -1) return undefined;
  return projects[(i + 1) % projects.length];
}
