import { MaskedHeading } from "@/components/ui/masked-heading";
import { SectionLabel } from "@/components/ui/section-label";
import { processIntro } from "@/data/process";
import { ProcessScrolly } from "./process-scrolly";

/** "How I build": four chapters that play as you scroll (pinned on large screens). */
export function Process() {
  return (
    <ProcessScrolly
      header={
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-6">
            <SectionLabel index="05">Process</SectionLabel>
            <MaskedHeading
              id="process-heading"
              before="How I"
              italic="build"
              className="text-5xl md:text-7xl lg:text-6xl xl:text-7xl"
            />
          </div>
          <p className="text-muted max-w-sm text-base leading-relaxed lg:pb-2">
            {processIntro}
          </p>
        </div>
      }
    />
  );
}
