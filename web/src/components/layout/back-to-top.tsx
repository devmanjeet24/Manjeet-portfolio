"use client";

import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSmoothScroll } from "./smooth-scroll-provider";

export function BackToTop() {
  const { scrollTo } = useSmoothScroll();
  return (
    <Button
      variant="secondary"
      className="shrink-0 self-start lg:self-auto"
      onClick={() => scrollTo(0, 0)}
    >
      Back to top
      <ArrowUp aria-hidden className="size-4" />
    </Button>
  );
}
