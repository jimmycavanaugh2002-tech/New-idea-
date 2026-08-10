import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border py-12">
      <Container className="flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-ink-faint">Everything you own. Nothing you forget.</p>
        </div>
        <div className="flex items-center gap-6 text-sm text-ink-soft">
          <a href="#features" className="hover:text-ink">
            Features
          </a>
          <a href="#pricing" className="hover:text-ink">
            Pricing
          </a>
          <Link href="/login" className="hover:text-ink">
            Sign in
          </Link>
        </div>
        <p className="text-sm text-ink-faint">© {new Date().getFullYear()} Vaultly</p>
      </Container>
    </footer>
  );
}
