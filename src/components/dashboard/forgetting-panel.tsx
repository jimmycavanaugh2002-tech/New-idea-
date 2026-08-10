import Link from "next/link";
import { BellRing } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusDot } from "@/components/ui/status-dot";
import type { ForgottenEntry } from "@/lib/ownership";

export function ForgettingPanel({ entries }: { entries: ForgottenEntry[] }) {
  if (entries.length === 0) {
    return (
      <Card className="mb-8 flex items-center gap-3 p-6">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-good-soft text-good">
          <BellRing className="size-4" />
        </span>
        <p className="text-sm text-ink-soft">
          <span className="font-semibold text-ink">Nothing forgotten.</span> Everything you own is on track.
        </p>
      </Card>
    );
  }

  return (
    <Card className="mb-8 p-6">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
          <BellRing className="size-4" />
        </span>
        <h2 className="font-semibold text-ink">
          You may have forgotten {entries.length} thing{entries.length === 1 ? "" : "s"}
        </h2>
      </div>
      <ul className="mt-4 divide-y divide-border">
        {entries.map((entry) => (
          <li key={entry.row.key} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3">
            <Link
              href={`/items/${entry.itemId}`}
              className="flex min-w-0 items-center gap-2.5 text-sm text-ink hover:text-brand"
            >
              <StatusDot level={entry.row.level} />
              <span className="font-medium">{entry.itemName}</span>
              <span className="truncate text-ink-faint">— {entry.row.label}</span>
            </Link>
            <span className="text-sm text-ink-soft">{entry.row.detail}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
