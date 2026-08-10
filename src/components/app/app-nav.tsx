import Link from "next/link";
import { Plus, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/button";
import type { SafeUser } from "@/lib/auth/dal";

export function AppNav({ user }: { user: SafeUser }) {
  const initial = (user.name ?? user.email).slice(0, 1).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper/80 backdrop-blur-md print:hidden">
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" aria-label="Vaultly dashboard">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-ink-soft sm:flex">
            <Link href="/dashboard" className="transition-colors hover:text-ink">
              Dashboard
            </Link>
            <Link href="/assistant" className="flex items-center gap-1.5 transition-colors hover:text-ink">
              <Sparkles className="size-3.5" />
              Assistant
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <LinkButton href="/items/new" size="sm">
            <Plus className="size-4" />
            Add item
          </LinkButton>
          <Link
            href="/settings"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-paper-sunken text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
            title={user.name ?? user.email}
          >
            {initial}
          </Link>
        </div>
      </Container>
    </header>
  );
}
