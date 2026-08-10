import type { Item, OwnershipTask, Warranty } from "@prisma/client";

export type StatusLevel = "green" | "yellow" | "red" | "neutral";

export interface StatusRow {
  key: string;
  label: string;
  level: StatusLevel;
  detail: string;
  dueDate?: Date | null;
  /** The Warranty or OwnershipTask id this row was derived from, so UI can act on it directly. */
  sourceId?: string;
  sourceType?: "warranty" | "task";
}

export interface ItemHealth {
  score: number;
  rows: StatusRow[];
}

export interface ForgottenEntry {
  itemId: string;
  itemName: string;
  row: StatusRow;
}

const MS_PER_DAY = 86_400_000;
const WARRANTY_WARN_DAYS = 60;
const DATE_TASK_WARN_DAYS = 30;
const MILEAGE_WARN_MILES = 500;

const LEVEL_PENALTY: Record<StatusLevel, number> = {
  green: 0,
  yellow: 6,
  red: 18,
  neutral: 0,
};

const LEVEL_RANK: Record<StatusLevel, number> = {
  red: 0,
  yellow: 1,
  neutral: 2,
  green: 3,
};

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/** Whole days from `from` to `to`; negative when `to` is in the past. */
export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / MS_PER_DAY);
}

/** Renders a magnitude like "41 months", "12 days", "today" — no sign. */
export function formatRelativeDays(days: number): string {
  const abs = Math.abs(Math.round(days));
  if (abs < 1) return "today";
  if (abs < 60) return `${abs} day${abs === 1 ? "" : "s"}`;
  const months = abs / 30.44;
  if (months < 11.5) {
    const rounded = Math.round(months);
    return `${rounded} month${rounded === 1 ? "" : "s"}`;
  }
  const years = Math.round(abs / 365.25);
  return `${years} year${years === 1 ? "" : "s"}`;
}

export function formatOwnershipDuration(purchaseDate: Date, now: Date = new Date()): string {
  const days = daysBetween(purchaseDate, now);
  if (days <= 0) return "Acquired today";
  return `Owned for ${formatRelativeDays(days)}`;
}

function dateStatusRow(opts: {
  key: string;
  label: string;
  dueDate: Date;
  now: Date;
  verb: "Expires" | "Due";
  warnDays: number;
  sourceId: string;
  sourceType: "warranty" | "task";
}): StatusRow {
  const { key, label, dueDate, now, verb, warnDays, sourceId, sourceType } = opts;
  const days = daysBetween(now, dueDate);
  let level: StatusLevel;
  let detail: string;

  if (days < 0) {
    level = "red";
    detail = `Overdue by ${formatRelativeDays(days)}`;
  } else if (days <= warnDays) {
    level = "yellow";
    detail = `Due in ${formatRelativeDays(days)}`;
  } else {
    level = "green";
    detail = `${verb} in ${formatRelativeDays(days)}`;
  }

  return { key, label, level, detail, dueDate, sourceId, sourceType };
}

function mileageStatusRow(opts: {
  key: string;
  label: string;
  dueMileage: number;
  currentMileage: number;
  sourceId: string;
}): StatusRow {
  const { key, label, dueMileage, currentMileage, sourceId } = opts;
  const remaining = dueMileage - currentMileage;
  let level: StatusLevel;
  let detail: string;

  if (remaining <= 0) {
    level = "red";
    detail = `Overdue by ${Math.abs(remaining).toLocaleString()} miles`;
  } else if (remaining <= MILEAGE_WARN_MILES) {
    level = "yellow";
    detail = `Due in ~${remaining.toLocaleString()} miles`;
  } else {
    level = "green";
    detail = `${remaining.toLocaleString()} miles remaining`;
  }

  return { key, label, level, detail, sourceId, sourceType: "task" };
}

function warrantyRow(warranty: Warranty, now: Date): StatusRow | null {
  if (!warranty.expirationDate) return null;
  return dateStatusRow({
    key: `warranty-${warranty.id}`,
    label: warranty.provider ? `Warranty (${warranty.provider})` : "Warranty",
    dueDate: warranty.expirationDate,
    now,
    verb: "Expires",
    warnDays: WARRANTY_WARN_DAYS,
    sourceId: warranty.id,
    sourceType: "warranty",
  });
}

function taskRow(task: OwnershipTask, item: Item, now: Date): StatusRow | null {
  if (task.completedAt) return null;

  if (task.category === "RECALL") {
    return {
      key: `task-${task.id}`,
      label: task.title || "Recall",
      level: "red",
      detail: "Action recommended",
      dueDate: task.dueDate,
      sourceId: task.id,
      sourceType: "task",
    };
  }

  if (task.dueMileage != null && item.currentMileage != null) {
    return mileageStatusRow({
      key: `task-${task.id}`,
      label: task.title,
      dueMileage: task.dueMileage,
      currentMileage: item.currentMileage,
      sourceId: task.id,
    });
  }

  if (task.dueDate) {
    return dateStatusRow({
      key: `task-${task.id}`,
      label: task.title,
      dueDate: task.dueDate,
      now,
      verb: "Due",
      sourceId: task.id,
      sourceType: "task",
      warnDays: DATE_TASK_WARN_DAYS,
    });
  }

  return null;
}

export function computeItemHealth(
  item: Item,
  warranties: Warranty[],
  tasks: OwnershipTask[],
  now: Date = new Date()
): ItemHealth {
  const rows: StatusRow[] = [];

  for (const warranty of warranties) {
    const row = warrantyRow(warranty, now);
    if (row) rows.push(row);
  }

  for (const task of tasks) {
    const row = taskRow(task, item, now);
    if (row) rows.push(row);
  }

  if (rows.length === 0) {
    return {
      score: 100,
      rows: [
        {
          key: "empty",
          label: "Tracking",
          level: "neutral",
          detail: "Add a warranty or task to start tracking this item",
        },
      ],
    };
  }

  rows.sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level]);

  const penalty = rows.reduce((sum, row) => sum + LEVEL_PENALTY[row.level], 0);
  const score = Math.max(0, Math.min(100, 100 - penalty));

  return { score, rows };
}

export function whatShouldIKnow(itemName: string, health: ItemHealth): string {
  const concerns = health.rows.filter((r) => r.level === "red" || r.level === "yellow");

  if (concerns.length === 0) {
    return `Everything looks good with your ${itemName} — no action needed right now.`;
  }

  const sentences = concerns.map((row) => {
    if (row.level === "red") {
      if (row.detail === "Action recommended") {
        return `${row.label} on your ${itemName} may require attention.`;
      }
      return `${row.label} on your ${itemName} is overdue — ${row.detail.toLowerCase()}.`;
    }
    return `${row.label} on your ${itemName} is coming up — ${row.detail.toLowerCase()}.`;
  });

  return sentences.join(" ");
}

export function whatAmIForgetting(
  entries: Array<{ itemId: string; itemName: string; health: ItemHealth }>
): ForgottenEntry[] {
  const forgotten: ForgottenEntry[] = [];

  for (const entry of entries) {
    for (const row of entry.health.rows) {
      if (row.level === "red" || row.level === "yellow") {
        forgotten.push({ itemId: entry.itemId, itemName: entry.itemName, row });
      }
    }
  }

  forgotten.sort((a, b) => {
    const rankDiff = LEVEL_RANK[a.row.level] - LEVEL_RANK[b.row.level];
    if (rankDiff !== 0) return rankDiff;
    const aDue = a.row.dueDate ? a.row.dueDate.getTime() : Infinity;
    const bDue = b.row.dueDate ? b.row.dueDate.getTime() : Infinity;
    return aDue - bDue;
  });

  return forgotten;
}

export function averageHealth(scores: number[]): number {
  if (scores.length === 0) return 100;
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
}
