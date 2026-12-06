import { Hero } from "@/components/hero/hero";
import { Preloader } from "@/components/layout/preloader";
import { About } from "@/components/sections/about";
import { AiProjects } from "@/components/sections/ai-projects";
import { Contact } from "@/components/sections/contact";
import { GithubActivity } from "@/components/sections/github-activity";
import { Experience } from "@/components/sections/experience";
import { Process } from "@/components/sections/process/process";
import { Projects } from "@/components/sections/projects";
import { Resume } from "@/components/sections/resume";
import { Skills } from "@/components/sections/skills";
import { Statement } from "@/components/sections/statement";
import { SectionPlaceholder } from "@/components/sections/section-placeholder";
import { SECTIONS } from "@/data/navigation";

/** Sections that already have a real component; the rest are still placeholders. */
const BUILT = new Set([
  "home",
  "about",
  "skills",
  "projects",
  "process",
  "ai",
  "github",
  "experience",
  "resume",
  "contact",
]);

export default function Home() {
  return (
    <main id="main">
      <Preloader />
      <Hero />
      <About />
      <Skills />
      <Statement />
      <Projects />
      <Process />
      <AiProjects />
      <GithubActivity />
      <Experience />
      <Resume />
      <Contact />
      {SECTIONS.map(({ id, label }, i) =>
        BUILT.has(id) ? null : (
          <SectionPlaceholder
            key={id}
            id={id}
            index={String(i + 1).padStart(2, "0")}
            label={label}
          />
        ),
      )}
    </main>
  );
}
