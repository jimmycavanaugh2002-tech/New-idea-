import { Calendar, FileText, PackageCheck, ShieldCheck, Wrench } from "lucide-react";
import type { TimelineEvent } from "@prisma/client";
import { formatDate } from "@/lib/format";
import type { LucideIcon } from "lucide-react";

const KIND_ICON: Record<string, LucideIcon> = {
  purchased: PackageCheck,
  warranty_registered: ShieldCheck,
  maintenance: Wrench,
  document_added: FileText,
};

export function Timeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-ink-faint">No history yet.</p>;
  }

  return (
    <ol className="space-y-5">
      {events.map((event) => {
        const Icon = KIND_ICON[event.kind] ?? Calendar;
        return (
          <li key={event.id} className="flex gap-3.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-paper-sunken text-ink-soft">
              <Icon className="size-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-ink">{event.title}</p>
              {event.description && <p className="mt-0.5 text-sm text-ink-soft">{event.description}</p>}
              <p className="mt-0.5 text-xs text-ink-faint">{formatDate(event.occurredAt)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
