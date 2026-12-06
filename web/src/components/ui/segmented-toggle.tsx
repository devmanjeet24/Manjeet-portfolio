"use client";

import { LayoutGroup, motion } from "framer-motion";
import { cn } from "@/lib/cn";

interface Option {
  id: string;
  label: string;
  /** Small number shown next to the label. */
  count?: number;
}

interface SegmentedToggleProps {
  options: readonly Option[];
  value: string;
  onChange: (id: string) => void;
  /** Unique per instance: scopes the sliding pill animation. */
  groupId: string;
  ariaLabel: string;
  className?: string;
}

/** Large two-way switch with a sliding active pill. For choosing which set of content to view. */
export function SegmentedToggle({
  options,
  value,
  onChange,
  groupId,
  ariaLabel,
  className,
}: SegmentedToggleProps) {
  return (
    <LayoutGroup id={groupId}>
      <div
        role="group"
        aria-label={ariaLabel}
        className={cn(
          "border-border bg-surface-glass inline-flex rounded-full border p-1.5 backdrop-blur-md",
          className,
        )}
      >
        {options.map((option) => {
          const selected = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.id)}
              className={cn(
                "relative inline-flex min-h-11 items-center gap-2.5 rounded-full px-6 py-2.5 font-mono text-[13px] tracking-[0.18em] uppercase transition-colors duration-300 md:px-8",
                selected ? "text-background" : "text-muted hover:text-foreground",
              )}
            >
              {selected ? (
                <motion.span
                  layoutId={`${groupId}-pill`}
                  className="bg-foreground absolute inset-0 rounded-full"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              ) : null}
              <span className="relative">{option.label}</span>
              {option.count !== undefined ? (
                <span className="relative opacity-70">{option.count}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
