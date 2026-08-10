import { NextResponse } from "next/server";
import * as z from "zod";
import { verifySession } from "@/lib/auth/dal";
import { answerOwnershipQuestion } from "@/lib/ai/assistant";

const RequestSchema = z.object({
  question: z.string().trim().min(1).max(1000),
  itemId: z.string().trim().max(100).optional(),
});

export async function POST(request: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Sign in required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Ask a question first." }, { status: 400 });
  }

  const result = await answerOwnershipQuestion(session.userId, parsed.data.question, parsed.data.itemId);
  return NextResponse.json(result);
}
