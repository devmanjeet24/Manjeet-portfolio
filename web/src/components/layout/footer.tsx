import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionDivider } from "@/components/ui/section-divider";
import { profile } from "@/data/profile";
import { BackToTop } from "./back-to-top";
import { FooterMeta } from "./footer-meta";

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden pt-10 pb-24 lg:pb-10">
      <SectionDivider />
      <Container
        size="wide"
        // Room for the floating chat button: below the content on phones, to its right from lg.
        className="flex flex-col gap-8 min-[1560px]:pr-10 lg:flex-row lg:items-center lg:justify-between lg:pr-28"
      >
        <FooterMeta name={profile.name} />

        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {profile.socials.map(({ label, url }) => (
            <li key={label}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-sweep text-muted hover:text-foreground group relative inline-flex items-center gap-1 font-mono text-[13px] tracking-[0.14em] uppercase transition-colors before:absolute before:-inset-x-2 before:-inset-y-3.5 before:content-['']"
              >
                {label}
                <ArrowUpRight
                  aria-hidden
                  className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </li>
          ))}
        </ul>

        <BackToTop />
      </Container>
    </footer>
  );
}
