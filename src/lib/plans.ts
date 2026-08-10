import type { Plan } from "@prisma/client";

export const FREE_ITEM_LIMIT = 25;

export function itemLimitFor(plan: Plan): number | null {
  return plan === "FREE" ? FREE_ITEM_LIMIT : null;
}
