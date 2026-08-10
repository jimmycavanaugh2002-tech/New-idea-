import "server-only";
import * as z from "zod";
import { getAnthropicClient, AI_MODEL } from "./client";
import { CATEGORY_OPTIONS } from "@/lib/categories";

const ExtractedItemSchema = z.object({
  name: z.string().trim().min(1).optional(),
  brand: z.string().trim().min(1).optional(),
  model: z.string().trim().min(1).optional(),
  category: z.enum(CATEGORY_OPTIONS).optional(),
  serialNumber: z.string().trim().min(1).optional(),
  purchaseDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  purchasePrice: z.number().positive().optional(),
  retailer: z.string().trim().min(1).optional(),
  warrantyProvider: z.string().trim().min(1).optional(),
  warrantyMonths: z.number().positive().max(600).optional(),
});

export type ExtractedItem = z.infer<typeof ExtractedItemSchema>;

export type ExtractResult =
  | { ok: true; data: ExtractedItem }
  | { ok: false; reason: "not_configured" | "extraction_failed"; message: string };

const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
type AcceptedImageType = (typeof ACCEPTED_IMAGE_TYPES)[number];

const SYSTEM_PROMPT = `You extract structured ownership data from a photo of a receipt, product, serial number tag, or warranty document.

Respond with ONLY a compact JSON object — no prose, no markdown code fences. Include any of these keys you can read or reasonably infer, and omit the rest:
- name (string): a short product name, e.g. "MacBook Pro 14-inch"
- brand (string)
- model (string)
- category (one of exactly: ${CATEGORY_OPTIONS.join(", ")})
- serialNumber (string) — only if actually visible in the image, never invented
- purchaseDate (string, YYYY-MM-DD) — only if a date is visible
- purchasePrice (number, no currency symbol) — only if a price is visible
- retailer (string)
- warrantyProvider (string) — usually the manufacturer
- warrantyMonths (number) — the typical manufacturer warranty length in months for this kind of product, if you can reasonably infer one (e.g. 12 for most consumer electronics)

Never fabricate a serial number, price, or date that isn't legible in the image. If the image doesn't look like a receipt, product, or warranty document, return {}.`;

function parseDataUrl(imageDataUrl: string): { mediaType: AcceptedImageType; base64: string } | null {
  const match = /^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/.exec(imageDataUrl);
  if (!match) return null;

  const [, rawMediaType, base64] = match;
  const mediaType = rawMediaType === "image/jpg" ? "image/jpeg" : rawMediaType;
  if (!ACCEPTED_IMAGE_TYPES.includes(mediaType as AcceptedImageType)) return null;

  return { mediaType: mediaType as AcceptedImageType, base64 };
}

function stripJsonFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
}

export async function extractItemFromImage(imageDataUrl: string): Promise<ExtractResult> {
  const client = getAnthropicClient();
  if (!client) {
    return {
      ok: false,
      reason: "not_configured",
      message: "AI extraction isn't configured on this deployment. Enter the details manually below.",
    };
  }

  const parsed = parseDataUrl(imageDataUrl);
  if (!parsed) {
    return { ok: false, reason: "extraction_failed", message: "That doesn't look like a supported image (PNG, JPEG, or WebP)." };
  }

  try {
    const response = await client.messages.create({
      model: AI_MODEL,
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: parsed.mediaType, data: parsed.base64 },
            },
            { type: "text", text: "Extract the ownership details from this image as JSON." },
          ],
        },
      ],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return { ok: false, reason: "extraction_failed", message: "The model didn't return a readable response." };
    }

    let json: unknown;
    try {
      json = JSON.parse(stripJsonFences(textBlock.text));
    } catch {
      return { ok: false, reason: "extraction_failed", message: "Couldn't parse the model's response. Try again or enter details manually." };
    }

    const validated = ExtractedItemSchema.safeParse(json);
    if (!validated.success) {
      return { ok: false, reason: "extraction_failed", message: "Couldn't understand the model's response. Try entering details manually." };
    }

    return { ok: true, data: validated.data };
  } catch (error) {
    console.error("[ai/extract] extraction failed", error);
    return { ok: false, reason: "extraction_failed", message: "AI extraction failed. Try entering details manually." };
  }
}
