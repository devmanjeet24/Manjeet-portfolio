import { MaskedHeading } from "@/components/ui/masked-heading";
import { SectionLabel } from "@/components/ui/section-label";
import { ProcessScrolly } from "./process-scrolly";

/** "How I build": four chapters that play as you scroll (pinned on large screens). */
export function Process() {
  return (
    <ProcessScrolly
      header={
        <div className="space-y-6">
          <SectionLabel index="05">Process</SectionLabel>
          <MaskedHeading
            id="process-heading"
            before="How I"
            italic="build"
            className="text-5xl md:text-7xl lg:text-6xl xl:text-7xl"
          />
        </div>
      }
    />
  );
}
