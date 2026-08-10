import { Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";

export function WhatShouldIKnowCard({ summary }: { summary: string }) {
  return (
    <Card className="flex items-start gap-3.5 p-6">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
        <Sparkles className="size-4.5" />
      </span>
      <div>
        <h2 className="font-semibold text-ink">What should I know?</h2>
        <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">{summary}</p>
      </div>
    </Card>
  );
}
