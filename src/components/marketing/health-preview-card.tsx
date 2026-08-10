import { Car } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { StatusDot } from "@/components/ui/status-dot";
import type { StatusLevel } from "@/lib/ownership";

const ROWS: { label: string; level: StatusLevel; detail: string }[] = [
  { label: "Warranty", level: "green", detail: "41 months remaining" },
  { label: "Registration", level: "green", detail: "Expires in 7 months" },
  { label: "Oil service", level: "yellow", detail: "Due in ~1,200 miles" },
  { label: "Tire rotation", level: "green", detail: "3,400 miles remaining" },
  { label: "Recall", level: "red", detail: "Action recommended" },
];

export function HealthPreviewCard() {
  return (
    <Card className="w-full max-w-md p-6 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Car className="size-5.5" />
          </span>
          <div>
            <p className="font-semibold text-ink">2025 GMC Sierra</p>
            <p className="text-xs text-ink-faint">Example item</p>
          </div>
        </div>
        <ProgressRing value={92} size={64} strokeWidth={6} />
      </div>

      <div className="mt-6 space-y-3.5 border-t border-border pt-5">
        {ROWS.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2.5 text-ink-soft">
              <StatusDot level={row.level} />
              {row.label}
            </span>
            <span className="font-medium text-ink">{row.detail}</span>
          </div>
        ))}
      </div>

    </Card>
  );
}
