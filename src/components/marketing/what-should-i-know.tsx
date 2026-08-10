import { Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";

export function WhatShouldIKnowSection() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            &ldquo;What should I do?&rdquo;
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">
            Vaultly doesn&apos;t just store what you own — it watches every warranty,
            registration, and maintenance date and tells you, in plain language, what
            actually needs your attention this month.
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          <div className="flex items-start gap-3.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Sparkles className="size-4.5" />
            </span>
            <div className="space-y-3 text-[0.95rem] leading-relaxed text-ink">
              <p>Your vehicle&apos;s oil service is approaching.</p>
              <p>Your registration expires December 14.</p>
              <p>One manufacturer recall may apply to your vehicle.</p>
            </div>
          </div>
          <div className="mt-5 border-t border-border pt-4">
            <span className="text-sm font-medium text-brand">View details →</span>
          </div>
        </Card>
      </Container>
    </section>
  );
}
