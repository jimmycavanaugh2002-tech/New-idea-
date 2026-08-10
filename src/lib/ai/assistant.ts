import "server-only";
import type { Item, OwnershipTask, Warranty } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getAnthropicClient, AI_MODEL } from "./client";
import { computeItemHealth } from "@/lib/ownership";
import { CATEGORY_LABEL } from "@/lib/categories";
import { formatCurrency, formatDate, formatMileage } from "@/lib/format";

export type AssistantResult =
  | { ok: true; answer: string }
  | { ok: false; reason: "not_configured" | "failed"; message: string };

type ItemWithRelations = Item & { warranties: Warranty[]; tasks: OwnershipTask[] };

function formatItemContext(item: ItemWithRelations): string {
  const health = computeItemHealth(item, item.warranties, item.tasks);
  const lines: string[] = [];

  lines.push(`- ${item.name} (${CATEGORY_LABEL[item.category]})`);
  if (item.brand || item.model) lines.push(`  Brand/model: ${[item.brand, item.model].filter(Boolean).join(" ")}`);
  if (item.purchaseDate) lines.push(`  Purchased: ${formatDate(item.purchaseDate)}`);
  if (item.purchasePrice != null) lines.push(`  Purchase price: ${formatCurrency(item.purchasePrice)}`);
  if (item.retailer) lines.push(`  Retailer: ${item.retailer}`);
  if (item.currentMileage != null) lines.push(`  Current mileage: ${formatMileage(item.currentMileage)}`);
  lines.push(`  Ownership health: ${health.score}/100`);

  const activeRows = health.rows.filter((row) => row.level !== "neutral");
  if (activeRows.length > 0) {
    lines.push(`  Status:`);
    for (const row of activeRows) {
      lines.push(`    - ${row.label}: ${row.level} — ${row.detail}`);
    }
  }

  if (item.notes) lines.push(`  Notes: ${item.notes}`);
  if (item.status !== "ACTIVE") lines.push(`  Status flag: ${item.status}`);

  return lines.join("\n");
}

const SYSTEM_PROMPT = `You are the Vaultly Ownership Assistant. You answer questions about the items a user has stored in Vaultly, a personal ownership platform.

Rules:
- Answer ONLY from the item data provided below. Never invent a price, date, warranty term, or detail that isn't given.
- If the data doesn't contain the answer, say so plainly and suggest what the user could add to Vaultly (a warranty, a purchase price, a document) to get a real answer next time.
- Be concise: a sentence or two for a question about one item, a short list when it spans several.
- Refer to items by name. Don't repeat the raw "health score" number unless asked about overall health specifically.
- You're talking to the item owner directly — second person, conversational, no filler.`;

export async function answerOwnershipQuestion(
  userId: string,
  question: string,
  focusItemId?: string
): Promise<AssistantResult> {
  const client = getAnthropicClient();
  if (!client) {
    return {
      ok: false,
      reason: "not_configured",
      message: "The AI assistant isn't configured on this deployment yet. Add an ANTHROPIC_API_KEY to enable it.",
    };
  }

  const items = await prisma.item.findMany({
    where: { userId },
    include: { warranties: true, tasks: { where: { completedAt: null } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  if (items.length === 0) {
    return {
      ok: true,
      answer: "You haven't added anything to your vault yet — add an item and I can start answering questions about it.",
    };
  }

  const focusItem = focusItemId ? items.find((item) => item.id === focusItemId) : undefined;
  const context = items.map(formatItemContext).join("\n\n");
  const todayLine = `Today's date: ${formatDate(new Date())}`;
  const focusLine = focusItem
    ? `\nThe user is currently viewing "${focusItem.name}" — prioritize that item if the question is ambiguous.`
    : "";

  try {
    const response = await client.messages.create({
      model: AI_MODEL,
      max_tokens: 700,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `${todayLine}${focusLine}\n\nItems in the vault:\n\n${context}\n\nQuestion: ${question}`,
        },
      ],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return { ok: false, reason: "failed", message: "The assistant didn't return a readable response." };
    }

    return { ok: true, answer: textBlock.text.trim() };
  } catch (error) {
    console.error("[ai/assistant] request failed", error);
    return { ok: false, reason: "failed", message: "The assistant couldn't answer that just now. Try again in a moment." };
  }
}
