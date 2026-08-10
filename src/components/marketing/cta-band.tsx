import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/button";

export function CtaBand() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="rounded-[var(--radius-card)] bg-ink px-8 py-16 text-center sm:px-16 sm:py-20">
          <h2 className="text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            Start your vault in two minutes
          </h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-paper/70">
            Add your first item, and Vaultly starts watching it for you.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <LinkButton href="/signup" size="lg">
              Get started free
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
