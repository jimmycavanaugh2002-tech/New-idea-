import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/db";
import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/button";
import { ItemCard } from "@/components/dashboard/item-card";
import { ForgettingPanel } from "@/components/dashboard/forgetting-panel";
import { averageHealth, computeItemHealth, whatAmIForgetting } from "@/lib/ownership";
import { itemLimitFor } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await requireUser();

  const items = await prisma.item.findMany({
    where: { userId: user.id, status: "ACTIVE" },
    include: {
      warranties: true,
      tasks: { where: { completedAt: null } },
    },
    orderBy: { createdAt: "desc" },
  });

  const healthByItem = items.map((item) => ({
    item,
    health: computeItemHealth(item, item.warranties, item.tasks),
  }));

  const forgotten = whatAmIForgetting(
    healthByItem.map(({ item, health }) => ({ itemId: item.id, itemName: item.name, health }))
  );

  const avgHealth = averageHealth(healthByItem.map(({ health }) => health.score));
  const limit = itemLimitFor(user.plan);
  const atLimit = limit != null && items.length >= limit;

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Your vault
          </h1>
          <p className="mt-2 text-ink-soft">
            {items.length} item{items.length === 1 ? "" : "s"} tracked
            {items.length > 0 && <> · Average health {avgHealth}/100</>}
            {limit != null && (
              <>
                {" "}
                · <span className={atLimit ? "font-medium text-warn" : undefined}>{items.length}/{limit} on Free</span>
              </>
            )}
          </p>
        </div>
        {!atLimit && (
          <LinkButton href="/items/new" size="lg">
            <Plus className="size-4" />
            Add item
          </LinkButton>
        )}
      </div>

      {atLimit && (
        <p className="mt-4 rounded-[var(--radius-control)] border border-warn/30 bg-warn-soft px-4 py-3 text-sm text-warn">
          You&apos;ve reached the 25-item Free limit.{" "}
          <Link href="/#pricing" className="font-medium underline underline-offset-2">
            Upgrade to Vaultly Plus
          </Link>{" "}
          for unlimited items.
        </p>
      )}

      <div className="mt-8">
        {items.length > 0 && <ForgettingPanel entries={forgotten} />}

        {items.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {healthByItem.map(({ item }) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </Container>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-border-strong px-6 py-20 text-center">
      <h2 className="text-xl font-semibold text-ink">Your vault is empty</h2>
      <p className="mt-2 max-w-sm text-ink-soft">
        Add your first item — a car, a laptop, anything expensive — and Vaultly starts
        watching it for you.
      </p>
      <LinkButton href="/items/new" size="lg" className="mt-6">
        <Plus className="size-4" />
        Add your first item
      </LinkButton>
    </div>
  );
}
