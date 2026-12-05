import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { BookOpenCheck, Gauge, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ScrollRevealText } from "@/components/ui/scroll-reveal-text";
import { SectionDivider } from "@/components/ui/section-divider";
import { SectionLabel } from "@/components/ui/section-label";
import { profile } from "@/data/profile";
import { StatementArt } from "./statement-art";

const PRINCIPLE_ICONS = [BookOpenCheck, Gauge, ShieldCheck] as const;

const PUBLIC = path.join(process.cwd(), "public");
const AVATARS = ["avatar.webp", "avatar.png", "avatar.jpg"] as const;

/** Optional art: drop files into /public and they show up, remove them and the layout collapses. */
function findArt() {
  const avatarFile = AVATARS.find((name) =>
    existsSync(path.join(PUBLIC, "images", name)),
  );
  const lottiePath = path.join(PUBLIC, "animations", "developer.json");
  const lottieData = existsSync(lottiePath)
    ? (JSON.parse(readFileSync(lottiePath, "utf8")) as object)
    : undefined;
  return { avatar: avatarFile ? `/images/${avatarFile}` : undefined, lottieData };
}

/**
 * A pause between Skills and Projects: one sentence in my own words, set large, with three short
 * principles under it. The sentence lights up word by word as it scrolls past, so the page
 * changes pace before the long project list. An avatar and a small animation sit beside it when
 * their files exist (see `findArt`).
 */
export function Statement() {
  const art = findArt();
  const hasArt = Boolean(art.avatar || art.lottieData);

  return (
    <section aria-label="What I care about" className="relative py-28 md:py-44">
      <SectionDivider />
      <Container size="wide" className="space-y-14">
        <SectionLabel>What I care about</SectionLabel>
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <ScrollRevealText
            paragraphs={[profile.statement]}
            className={
              hasArt
                ? "font-display text-4xl leading-[1.12] tracking-tight text-balance md:text-5xl lg:col-span-7 lg:text-6xl"
                : "font-display max-w-5xl text-4xl leading-[1.12] tracking-tight text-balance md:text-6xl lg:col-span-12 lg:text-7xl"
            }
          />
          {hasArt ? (
            <div className="lg:col-span-5">
              <StatementArt
                avatar={art.avatar}
                lottieData={art.lottieData}
                avatarAlt="Illustration of Manjeet at work"
              />
            </div>
          ) : null}
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {profile.principles.map((item, i) => {
            const Icon = PRINCIPLE_ICONS[i];
            return (
              <li key={item.title}>
                <Reveal delay={i * 0.08} className="h-full">
                  <Card interactive className="relative flex h-full flex-col gap-5 p-7">
                    <span
                      aria-hidden
                      className="text-foreground/[0.06] font-display absolute top-4 right-6 text-7xl leading-none select-none"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="border-accent/30 bg-accent/10 text-accent flex size-11 items-center justify-center rounded-xl border">
                      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                    </span>
                    <h3 className="font-display text-2xl tracking-tight md:text-[1.7rem]">
                      {item.title}
                    </h3>
                    <p className="text-muted text-base leading-relaxed">{item.text}</p>
                    <p className="border-border text-accent mt-auto border-t pt-4 font-mono text-xs tracking-[0.08em]">
                      {item.proof}
                    </p>
                  </Card>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
