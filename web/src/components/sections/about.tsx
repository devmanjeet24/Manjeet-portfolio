"use client";

import { motion, type Variants } from "framer-motion";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CountUp } from "@/components/ui/count-up";
import { MaskedHeading } from "@/components/ui/masked-heading";
import { ScrollRevealText } from "@/components/ui/scroll-reveal-text";
import { SectionLabel } from "@/components/ui/section-label";
import { profile } from "@/data/profile";
import { skillCategories } from "@/data/skills";
import { AboutPortrait } from "./about-portrait";
import { DownloadResumeButton } from "./download-resume-button";
import { DURATION, EASE, VIEWPORT } from "@/lib/motion";
import { SectionDivider } from "@/components/ui/section-divider";
import { Reveal } from "@/components/ui/reveal";
import { Parallax } from "@/components/ui/parallax";

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE } },
};

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <motion.div variants={item}>
      <Card className="flex h-full flex-col-reverse justify-end gap-3 p-3 @max-sm:flex-row-reverse @max-sm:items-center @max-sm:justify-between @max-sm:px-4 @lg:p-5">
        <dt className="text-muted font-mono text-xs tracking-[0.02em] uppercase @lg:tracking-[0.1em]">
          {label}
        </dt>
        <dd className="font-display text-4xl leading-none tracking-tight @lg:text-5xl">
          {children}
        </dd>
      </Card>
    </motion.div>
  );
}

/** Pulsing green dot: "live" indicator. */
function LiveDot() {
  return (
    <span aria-hidden className="relative flex size-2.5">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70" />
      <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
    </span>
  );
}

export function About() {
  const github = profile.socials.find((s) => s.icon === "github");
  const technologies = skillCategories.reduce((n, c) => n + c.skills.length, 0);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative py-16 md:py-24"
    >
      <SectionDivider />
      <Container size="wide">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left: heading, text, buttons */}
          <div className="space-y-8 lg:col-span-7">
            <SectionLabel index="02">About</SectionLabel>
            <MaskedHeading
              id="about-heading"
              before="A bit about"
              italic="me"
              className="text-5xl md:text-7xl lg:text-8xl"
            />
            <ScrollRevealText
              paragraphs={profile.longBio}
              className="text-foreground max-w-2xl text-lg leading-relaxed md:text-xl"
            />
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <DownloadResumeButton size="lg" magnetic source="about" />
              {github ? (
                <Button
                  href={github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  size="lg"
                  arrow="up-right"
                >
                  GitHub
                </Button>
              ) : null}
            </div>
            <Reveal delay={0.1} className="pt-6">
              <Card className="max-w-2xl space-y-4 p-5">
                <div className="flex items-center gap-2.5">
                  <LiveDot />
                  <p className="text-muted font-mono text-[13px] tracking-[0.22em] uppercase">
                    Currently
                  </p>
                </div>
                <dl className="space-y-3 text-sm leading-relaxed">
                  <div>
                    <dt className="text-accent font-mono text-[13px] tracking-[0.22em] uppercase">
                      Building
                    </dt>
                    <dd className="mt-1">{profile.currently.building}</dd>
                  </div>
                  <div>
                    <dt className="text-accent font-mono text-[13px] tracking-[0.22em] uppercase">
                      Learning
                    </dt>
                    <dd className="mt-1">{profile.currently.learning}</dd>
                  </div>
                </dl>
              </Card>
            </Reveal>
          </div>

          {/* Right: image frame and facts (stays in view while the text scrolls) */}
          <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
            <Reveal>
              <Parallax offset={18}>
                <AboutPortrait />
              </Parallax>
            </Reveal>

            <div className="@container">
              <motion.dl
                variants={list}
                initial="hidden"
                whileInView="show"
                viewport={VIEWPORT}
                className="grid gap-3 @sm:grid-cols-3"
              >
                <Stat label="Months of experience">
                  <CountUp value={profile.stats.monthsOfExperience} suffix="+" />
                </Stat>
                <Stat label="Projects built">
                  <CountUp value={profile.stats.projectsShipped} suffix="+" />
                </Stat>
                <Stat label="Technologies">
                  <CountUp value={technologies} />
                </Stat>
              </motion.dl>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
