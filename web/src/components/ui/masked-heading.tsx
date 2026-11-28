import { cn } from "@/lib/cn";
import { SplitText } from "./split-text";

interface MaskedHeadingProps {
  /** Plain words before the italic one. */
  before?: string;
  /** The single emphasised (italic) word. */
  italic: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  className?: string;
}

/**
 * Section heading in the display serif: its words rise out of a mask, in reading order, when it
 * scrolls into view (SplitText, by words, so a wrapped heading still reads line by line).
 */
export function MaskedHeading({
  before = "",
  italic,
  as = "h2",
  id,
  className,
}: MaskedHeadingProps) {
  return (
    <SplitText
      as={as}
      id={id}
      by="words"
      text={[{ text: before }, { text: italic, em: true }]}
      className={cn("font-display leading-[1.02] tracking-tight text-balance", className)}
    />
  );
}
