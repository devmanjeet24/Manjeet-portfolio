import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CountUp } from "@/components/ui/count-up";
import { MaskedHeading } from "@/components/ui/masked-heading";
import { Reveal } from "@/components/ui/reveal";
import { SectionDivider } from "@/components/ui/section-divider";
import { SectionLabel } from "@/components/ui/section-label";
import { getGithubActivity } from "@/lib/github";
import { ContributionGraph } from "./contribution-graph";

/**
 * Live numbers from the public GitHub profile, cached for an hour. If GitHub cannot be reached
 * the whole section is left out rather than showing empty boxes.
 */
export async function GithubActivity() {
  const data = await getGithubActivity();
  if (!data) return null;

  const stats = [
    { label: "Public commits", value: data.commits },
    { label: "Repositories", value: data.repositories },
    { label: "Contributions, last year", value: data.contributionsLastYear },
  ];

  return (
    <section
      id="github"
      aria-labelledby="github-heading"
      className="relative overflow-hidden py-24 md:py-36"
    >
      <SectionDivider />
      <Container size="wide" className="space-y-12 md:space-y-16">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="space-y-6">
            <SectionLabel index="07">GitHub</SectionLabel>
            <MaskedHeading
              id="github-heading"
              before="Building in"
              italic="public"
              className="text-5xl md:text-7xl lg:text-8xl"
            />
            <p className="text-muted max-w-xl text-base leading-relaxed md:text-lg">
              A live count from my public GitHub: what I commit, and how often.
            </p>
          </div>
          <Button
            href={data.profileUrl}
            variant="secondary"
            arrow="up-right"
            target="_blank"
            rel="noopener noreferrer"
            className="self-start px-6 py-3 text-xs md:self-auto"
          >
            @{data.username}
          </Button>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.07} className="h-full">
              <Card className="flex h-full flex-col-reverse justify-end gap-3 p-5 md:p-6">
                <dt className="text-muted font-mono text-xs tracking-[0.12em] uppercase">
                  {stat.label}
                </dt>
                <dd className="font-display text-5xl leading-none tracking-tight md:text-6xl">
                  <CountUp value={stat.value} />
                </dd>
              </Card>
            </Reveal>
          ))}
          {data.topLanguage ? (
            <Reveal delay={stats.length * 0.07} className="h-full">
              <Card className="flex h-full flex-col-reverse justify-end gap-3 p-5 md:p-6">
                <dt className="text-muted font-mono text-xs tracking-[0.12em] uppercase">
                  Most used language
                </dt>
                <dd className="font-display text-4xl leading-none tracking-tight md:text-5xl">
                  {data.topLanguage}
                </dd>
              </Card>
            </Reveal>
          ) : null}
        </dl>

        <Reveal>
          <Card className="p-5 md:p-8">
            <ContributionGraph days={data.days} />
          </Card>
        </Reveal>

        <p className="text-muted max-w-2xl font-mono text-xs leading-relaxed tracking-[0.04em]">
          Public repositories only. Work done in private or client repositories is not
          counted here.
        </p>
      </Container>
    </section>
  );
}
