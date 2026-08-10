import { FileText, MessageCircle } from "lucide-react";
import type { Item } from "@prisma/client";
import { Card } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Badge } from "@/components/ui/badge";
import { Button, LinkButton } from "@/components/ui/button";
import { CATEGORY_ICON, CATEGORY_LABEL } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/format";
import { formatOwnershipDuration } from "@/lib/ownership";
import { setItemStatus } from "@/app/actions/items";

export function ItemHero({ item, healthScore }: { item: Item; healthScore: number }) {
  const Icon = CATEGORY_ICON[item.category];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
        <div className="flex items-start gap-5">
          {item.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- data URL, not an optimizable remote asset
            <img src={item.photoUrl} alt="" className="size-24 rounded-2xl object-cover sm:size-28" />
          ) : (
            <span className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand sm:size-28">
              <Icon className="size-10" />
            </span>
          )}
          <div>
            <Badge tone="neutral">{CATEGORY_LABEL[item.category]}</Badge>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{item.name}</h1>
            {(item.brand || item.model) && (
              <p className="mt-1 text-ink-soft">{[item.brand, item.model].filter(Boolean).join(" · ")}</p>
            )}
            {item.purchaseDate && (
              <p className="mt-1 text-sm text-ink-faint">{formatOwnershipDuration(item.purchaseDate)}</p>
            )}
          </div>
        </div>
        <ProgressRing value={healthScore} size={88} strokeWidth={7} label="Health" />
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-border bg-border sm:grid-cols-4">
        <Stat label="Purchase price" value={formatCurrency(item.purchasePrice)} />
        <Stat label="Purchased" value={formatDate(item.purchaseDate)} />
        <Stat label="Retailer" value={item.retailer ?? "—"} />
        <Stat label="Serial / VIN" value={item.serialNumber ?? "—"} />
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-border p-6 sm:p-8">
        <LinkButton href={`/items/${item.id}/report`} variant="secondary" size="sm">
          <FileText className="size-4" />
          Prepare for sale
        </LinkButton>
        <LinkButton href={`/assistant?item=${item.id}`} variant="secondary" size="sm">
          <MessageCircle className="size-4" />
          Ask about this item
        </LinkButton>

        {item.status === "ACTIVE" && (
          <form action={setItemStatus} className="ml-auto flex gap-3">
            <input type="hidden" name="itemId" value={item.id} />
            <Button type="submit" name="status" value="SOLD" variant="ghost" size="sm">
              Mark as sold
            </Button>
            <Button type="submit" name="status" value="ARCHIVED" variant="ghost" size="sm">
              Archive
            </Button>
          </form>
        )}
        {item.status !== "ACTIVE" && (
          <form action={setItemStatus} className="ml-auto">
            <input type="hidden" name="itemId" value={item.id} />
            <Button type="submit" name="status" value="ACTIVE" variant="ghost" size="sm">
              Restore to active
            </Button>
          </form>
        )}
      </div>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-paper-raised p-4 sm:p-5">
      <p className="text-xs uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="mt-1 truncate font-medium text-ink">{value}</p>
    </div>
  );
}
