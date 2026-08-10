import { StatusDot } from "@/components/ui/status-dot";
import { Button } from "@/components/ui/button";
import { completeTask } from "@/app/actions/items";
import type { StatusRow } from "@/lib/ownership";

export function StatusRowsList({ rows }: { rows: StatusRow[] }) {
  return (
    <ul className="divide-y divide-border">
      {rows.map((row) => (
        <li key={row.key} className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3">
            <StatusDot level={row.level} />
            <div>
              <p className="font-medium text-ink">{row.label}</p>
              <p className="text-sm text-ink-soft">{row.detail}</p>
            </div>
          </div>
          {row.sourceType === "task" && row.sourceId && (
            <form action={completeTask}>
              <input type="hidden" name="taskId" value={row.sourceId} />
              <Button type="submit" variant="ghost" size="sm">
                Mark done
              </Button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
