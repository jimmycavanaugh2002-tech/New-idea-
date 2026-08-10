import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/button";
import { HealthPreviewCard } from "./health-preview-card";

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-16 sm:pb-28 sm:pt-24">
      <Container className="grid items-center gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="animate-fade-up">
          <p className="mb-5 inline-flex items-center rounded-full border border-border-strong bg-paper-raised px-3.5 py-1.5 text-xs font-medium text-ink-soft">
            A personal ownership platform
          </p>
          <h1 className="text-5xl font-semibold tracking-tight text-ink sm:text-6xl lg:text-[4.5rem] lg:leading-[1.05]">
            Everything you own.
            <br />
            Nothing you forget.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Vaultly keeps track of everything you own — warranties, receipts, maintenance,
            documents, and important deadlines — in one intelligent ownership dashboard that
            tells you what to do next.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <LinkButton href="/signup" size="lg">
              Get started free
            </LinkButton>
            <LinkButton href="/login" variant="secondary" size="lg">
              Try the live demo
            </LinkButton>
          </div>
          <p className="mt-5 text-sm text-ink-faint">
            Free for up to 25 items. No credit card required.
          </p>
        </div>

        <div className="flex justify-center lg:justify-end">
          <div className="animate-fade-up [animation-delay:150ms]">
            <HealthPreviewCard />
          </div>
        </div>
      </Container>
    </section>
  );
}
