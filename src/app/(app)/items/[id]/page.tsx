import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/db";
import { Container } from "@/components/ui/container";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ItemHero } from "@/components/items/item-hero";
import { WhatShouldIKnowCard } from "@/components/items/what-should-i-know";
import { StatusRowsList } from "@/components/items/status-rows-list";
import { AddTaskForm } from "@/components/items/add-task-form";
import { AddWarrantyForm } from "@/components/items/add-warranty-form";
import { DocumentList } from "@/components/items/document-list";
import { Timeline } from "@/components/items/timeline";
import { computeItemHealth, whatShouldIKnow } from "@/lib/ownership";

async function getItem(userId: string, id: string) {
  return prisma.item.findFirst({
    where: { id, userId },
    include: {
      warranties: true,
      tasks: true,
      documents: { orderBy: { uploadedAt: "desc" } },
      timelineEvents: { orderBy: { occurredAt: "desc" } },
    },
  });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const user = await requireUser();
  const item = await getItem(user.id, id);
  return { title: item?.name ?? "Item" };
}

export default async function ItemDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const item = await getItem(user.id, id);

  if (!item) notFound();

  const health = computeItemHealth(item, item.warranties, item.tasks);
  const summary = whatShouldIKnow(item.name, health);
  const hasWarranty = item.warranties.length > 0;

  return (
    <Container className="max-w-4xl space-y-6 py-10 sm:py-14">
      <ItemHero item={item} healthScore={health.score} />

      <WhatShouldIKnowCard summary={summary} />

      <Card>
        <CardHeader className="flex items-center justify-between">
          <h2 className="font-semibold text-ink">Ownership status</h2>
        </CardHeader>
        <CardBody>
          <StatusRowsList rows={health.rows.filter((row) => row.level !== "neutral")} />
          {health.rows.every((row) => row.level === "neutral") && (
            <p className="mb-4 text-sm text-ink-faint">Nothing tracked yet — add a warranty or a task below.</p>
          )}
          <div className="mt-4 flex flex-wrap gap-3 border-t border-border pt-4">
            <AddTaskForm itemId={item.id} />
            {!hasWarranty && <AddWarrantyForm itemId={item.id} />}
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-ink">Documents</h2>
          </CardHeader>
          <CardBody>
            <DocumentList itemId={item.id} documents={item.documents} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-semibold text-ink">Timeline</h2>
          </CardHeader>
          <CardBody>
            <Timeline events={item.timelineEvents} />
          </CardBody>
        </Card>
      </div>

      {item.notes && (
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-ink">Notes</h2>
          </CardHeader>
          <CardBody className="whitespace-pre-wrap text-sm text-ink-soft">{item.notes}</CardBody>
        </Card>
      )}
    </Container>
  );
}
