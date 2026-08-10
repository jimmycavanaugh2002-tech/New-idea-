"use client";

import { useRef, useState } from "react";
import { Loader2, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";

interface Message {
  role: "user" | "assistant";
  text: string;
}

const SUGGESTIONS = [
  "What maintenance do I have coming up?",
  "Show me everything with a warranty expiring this year",
  "How much did I spend across everything I own?",
  "What am I forgetting?",
];

export function AssistantChat({
  aiEnabled,
  focusItem,
}: {
  aiEnabled: boolean;
  focusItem?: { id: string; name: string } | null;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [scopedToItem, setScopedToItem] = useState(Boolean(focusItem));
  const listRef = useRef<HTMLDivElement>(null);

  async function ask(question: string) {
    if (!question.trim() || pending) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setPending(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          itemId: scopedToItem ? focusItem?.id : undefined,
        }),
      });
      const json: { ok: true; answer: string } | { ok: false; message: string } = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", text: json.ok ? json.answer : json.message }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong reaching the assistant. Try again in a moment." },
      ]);
    } finally {
      setPending(false);
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
      });
    }
  }

  return (
    <div className="flex h-[70vh] min-h-[480px] flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-paper-raised shadow-[var(--shadow-card)]">
      {focusItem && (
        <div className="flex items-center justify-between gap-2 border-b border-border bg-brand-soft px-5 py-2.5 text-sm text-brand">
          <span>
            Asking about <span className="font-medium">{focusItem.name}</span>
          </span>
          <button
            type="button"
            onClick={() => setScopedToItem((v) => !v)}
            className="flex items-center gap-1 text-xs underline underline-offset-2"
          >
            {scopedToItem ? (
              <>
                Ask about everything <X className="size-3" />
              </>
            ) : (
              "Focus on this item"
            )}
          </button>
        </div>
      )}

      <div ref={listRef} className="flex-1 space-y-5 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Sparkles className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-ink">Ask Vaultly about your stuff</p>
              <p className="mt-1 text-sm text-ink-soft">
                {aiEnabled
                  ? "Ask about warranties, maintenance, spending, or documents across everything you own."
                  : "AI features aren't configured on this deployment — add an ANTHROPIC_API_KEY to enable the assistant."}
              </p>
            </div>
            {aiEnabled && (
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="rounded-full border border-border-strong px-3.5 py-1.5 text-sm text-ink-soft transition-colors hover:border-brand hover:text-brand"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          messages.map((message, i) => (
            <div key={i} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.95rem] leading-relaxed",
                  message.role === "user" ? "bg-brand text-brand-ink" : "bg-paper-sunken text-ink"
                )}
              >
                {message.text}
              </div>
            </div>
          ))
        )}
        {pending && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl bg-paper-sunken px-4 py-2.5 text-ink-soft">
              <Loader2 className="size-4 animate-spin" />
              Thinking…
            </div>
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex items-center gap-3 border-t border-border p-4"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={aiEnabled ? "Ask about your stuff…" : "AI assistant not configured"}
          disabled={!aiEnabled || pending}
          aria-label="Ask a question"
        />
        <Button type="submit" size="md" disabled={!aiEnabled || pending || !input.trim()} aria-label="Send">
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
