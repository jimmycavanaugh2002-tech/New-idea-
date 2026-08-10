import "server-only";
import Anthropic from "@anthropic-ai/sdk";

let cachedClient: Anthropic | null | undefined;

export function aiEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export function getAnthropicClient(): Anthropic | null {
  if (cachedClient !== undefined) return cachedClient;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  cachedClient = apiKey ? new Anthropic({ apiKey }) : null;
  return cachedClient;
}

export const AI_MODEL = "claude-sonnet-5";
