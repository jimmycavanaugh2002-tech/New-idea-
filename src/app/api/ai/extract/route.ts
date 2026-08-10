import { NextResponse } from "next/server";
import * as z from "zod";
import { verifySession } from "@/lib/auth/dal";
import { extractItemFromImage } from "@/lib/ai/extract";

const MAX_DATA_URL_LENGTH = 8_000_000; // ~6MB decoded, generous for a phone photo

const RequestSchema = z.object({
  imageDataUrl: z.string().startsWith("data:image/").max(MAX_DATA_URL_LENGTH),
});

export async function POST(request: Request) {
  const session = await verifySession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Sign in required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Missing or invalid image." }, { status: 400 });
  }

  const result = await extractItemFromImage(parsed.data.imageDataUrl);
  return NextResponse.json(result);
}
