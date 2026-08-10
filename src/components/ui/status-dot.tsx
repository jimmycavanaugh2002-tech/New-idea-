import type { StatusLevel } from "@/lib/ownership";
import { cn } from "@/lib/cn";

const dotClasses: Record<StatusLevel, string> = {
  green: "bg-good-dot",
  yellow: "bg-warn-dot",
  red: "bg-bad-dot",
  neutral: "bg-neutral-dot",
};

const levelName: Record<StatusLevel, string> = {
  green: "On track",
  yellow: "Needs attention soon",
  red: "Action needed",
  neutral: "Not tracked",
};

export function StatusDot({ level, className }: { level: StatusLevel; className?: string }) {
  return (
    <span
      className={cn("inline-block size-2.5 shrink-0 rounded-full", dotClasses[level], className)}
      role="img"
      aria-label={levelName[level]}
    />
  );
}
