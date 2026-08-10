import Link from "next/link";
import type { Item, OwnershipTask, Warranty } from "@prisma/client";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { StatusDot } from "@/components/ui/status-dot";
import { CATEGORY_ICON, CATEGORY_LABEL } from "@/lib/categories";
import { computeItemHealth } from "@/lib/ownership";

interface ItemCardProps {
  item: Item & { warranties: Warranty[]; tasks: OwnershipTask[] };
}

export function ItemCard({ item }: ItemCardProps) {
  const health = computeItemHealth(item, item.warranties, item.tasks);
  const Icon = CATEGORY_ICON[item.category];
  const topRows = health.rows.filter((row) => row.level !== "neutral").slice(0, 2);

  return (
    <Link href={`/items/${item.id}`} className="group block">
      <Card className="h-full p-5 transition-shadow duration-200 hover:shadow-[var(--shadow-raised)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {item.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- user photo stored as a data URL, not an optimizable remote asset
              <img src={item.photoUrl} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
            ) : (
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Icon className="size-5.5" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold leading-snug text-ink group-hover:text-brand">{item.name}</p>
              <p className="text-xs text-ink-faint">{CATEGORY_LABEL[item.category]}</p>
            </div>
          </div>
          <ProgressRing value={health.score} size={44} strokeWidth={4.5} />
        </div>

        <div className="mt-4 space-y-2 border-t border-border pt-3.5">
          {topRows.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-ink-soft">
              <StatusDot level="green" />
              All good
            </p>
          ) : (
            topRows.map((row) => (
              <p key={row.key} className="flex items-center gap-2 text-sm text-ink-soft">
                <StatusDot level={row.level} />
                <span className="truncate">{row.label}</span>
              </p>
            ))
          )}
        </div>
      </Card>
    </Link>
  );
}
