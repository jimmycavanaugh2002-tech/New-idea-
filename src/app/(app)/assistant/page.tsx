import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/db";
import { Container } from "@/components/ui/container";
import { aiEnabled } from "@/lib/ai/client";
import { AssistantChat } from "./assistant-chat";

export const metadata: Metadata = {
  title: "Assistant",
};

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ item?: string }>;
}) {
  const user = await requireUser();
  const { item: itemId } = await searchParams;

  const focusItem = itemId
    ? await prisma.item.findFirst({
        where: { id: itemId, userId: user.id },
        select: { id: true, name: true },
      })
    : null;

  return (
    <Container className="max-w-3xl py-10 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Ask Vaultly</h1>
      <p className="mt-2 text-ink-soft">Your ownership assistant — grounded in what&apos;s actually in your vault.</p>

      <div className="mt-8">
        <AssistantChat aiEnabled={aiEnabled()} focusItem={focusItem} />
      </div>
    </Container>
  );
}
