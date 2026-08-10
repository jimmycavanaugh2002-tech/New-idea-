import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function MarketingNav({ isAuthed }: { isAuthed: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-paper/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" aria-label="Vaultly home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-ink-soft sm:flex">
          <a href="#features" className="transition-colors hover:text-ink">
            Features
          </a>
          <a href="#pricing" className="transition-colors hover:text-ink">
            Pricing
          </a>
        </nav>
        <div className="flex items-center gap-3">
          {isAuthed ? (
            <LinkButton href="/dashboard" size="sm">
              Go to dashboard
            </LinkButton>
          ) : (
            <>
              <Link href="/login" className="hidden text-sm font-medium text-ink-soft hover:text-ink sm:block">
                Sign in
              </Link>
              <LinkButton href="/signup" size="sm">
                Get started free
              </LinkButton>
            </>
          )}
        </div>
      </Container>
    </header>
  );
}
