import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/db";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/brand/logo";
import { CATEGORY_ICON, CATEGORY_LABEL, DOCUMENT_KIND_LABEL } from "@/lib/categories";
import { formatCurrency, formatDate, formatMileage, formatShortDate } from "@/lib/format";
import { computeItemHealth } from "@/lib/ownership";
import { PrintButton } from "./print-button";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const user = await requireUser();
  const item = await prisma.item.findFirst({ where: { id, userId: user.id }, select: { name: true } });
  return { title: item ? `${item.name} — Ownership Report` : "Ownership Report" };
}

export default async function ItemReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();

  const item = await prisma.item.findFirst({
    where: { id, userId: user.id },
    include: {
      warranties: true,
      tasks: true,
      documents: { orderBy: { uploadedAt: "asc" } },
      timelineEvents: { orderBy: { occurredAt: "asc" } },
    },
  });

  if (!item) notFound();

  const health = computeItemHealth(item, item.warranties, item.tasks);
  const Icon = CATEGORY_ICON[item.category];

  return (
    <Container className="max-w-3xl py-10 sm:py-14 print:max-w-none print:py-0">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href={`/items/${item.id}`} className="flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
          <ArrowLeft className="size-4" />
          Back to item
        </Link>
        <PrintButton />
      </div>

      <article className="rounded-[var(--radius-card)] border border-border bg-paper-raised p-8 shadow-[var(--shadow-card)] print:rounded-none print:border-none print:p-0 print:shadow-none sm:p-12">
        <header className="flex items-center justify-between border-b border-border pb-6">
          <Logo />
          <p className="text-xs text-ink-faint">Generated {formatDate(new Date())}</p>
        </header>

        <div className="mt-8 flex items-start gap-5">
          {item.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- data URL, not an optimizable remote asset
            <img src={item.photoUrl} alt="" className="size-20 rounded-xl object-cover" />
          ) : (
            <span className="flex size-20 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <Icon className="size-8" />
            </span>
          )}
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-faint">Ownership Report</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{item.name}</h1>
            <p className="mt-1 text-ink-soft">
              {CATEGORY_LABEL[item.category]}
              {(item.brand || item.model) && ` · ${[item.brand, item.model].filter(Boolean).join(" ")}`}
            </p>
          </div>
        </div>

        <Section title="Purchase details">
          <FactGrid
            facts={[
              ["Purchase date", formatDate(item.purchaseDate)],
              ["Purchase price", formatCurrency(item.purchasePrice)],
              ["Retailer", item.retailer ?? "—"],
              ["Serial / VIN", item.serialNumber ?? "—"],
              ...(item.currentMileage != null ? ([["Current mileage", formatMileage(item.currentMileage)]] as const) : []),
            ]}
          />
        </Section>

        <Section title="Warranty">
          {item.warranties.length === 0 ? (
            <p className="text-sm text-ink-faint">No warranty on file.</p>
          ) : (
            <ul className="space-y-3">
              {item.warranties.map((warranty) => (
                <li key={warranty.id} className="flex items-start gap-2.5 text-sm">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand" />
                  <span>
                    <span className="font-medium text-ink">{warranty.provider ?? "Manufacturer warranty"}</span>
                    {warranty.expirationDate && <> — expires {formatDate(warranty.expirationDate)}</>}
                    {warranty.coverageSummary && <p className="mt-0.5 text-ink-soft">{warranty.coverageSummary}</p>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Service & maintenance history">
          {item.timelineEvents.length === 0 ? (
            <p className="text-sm text-ink-faint">No history recorded.</p>
          ) : (
            <ul className="space-y-2.5">
              {item.timelineEvents.map((event) => (
                <li key={event.id} className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-ink">
                    {event.title}
                    {event.description && <span className="text-ink-soft"> — {event.description}</span>}
                  </span>
                  <span className="shrink-0 text-ink-faint">{formatShortDate(event.occurredAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Documents on file">
          {item.documents.length === 0 ? (
            <p className="text-sm text-ink-faint">No documents attached.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {item.documents.map((doc) => (
                <li key={doc.id} className="flex items-baseline justify-between gap-4">
                  <span className="text-ink">{doc.originalName ?? DOCUMENT_KIND_LABEL[doc.kind]}</span>
                  <span className="shrink-0 text-ink-faint">
                    {DOCUMENT_KIND_LABEL[doc.kind]} · {formatShortDate(doc.uploadedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Ownership health at time of report">
          <p className="text-sm text-ink-soft">
            {health.score}/100 —{" "}
            {health.rows
              .filter((row) => row.level !== "neutral")
              .map((row) => `${row.label}: ${row.detail}`)
              .join("; ") || "everything on track."}
          </p>
        </Section>

        <footer className="mt-10 border-t border-border pt-6 text-xs text-ink-faint">
          This report reflects records kept in Vaultly by the item&apos;s owner and is provided as-is for informational
          purposes.
        </footer>
      </article>
    </Container>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 break-inside-avoid">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function FactGrid({ facts }: { facts: ReadonlyArray<readonly [string, string]> }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs text-ink-faint">{label}</dt>
          <dd className="mt-0.5 font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
