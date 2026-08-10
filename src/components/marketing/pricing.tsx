import { Check } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

interface Tier {
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

const TIERS: Tier[] = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    description: "Everything you need to get your first items into Vaultly.",
    features: [
      "Up to 25 items",
      "Basic ownership records",
      "Basic reminders",
      "Basic document storage",
      "Basic warranty tracking",
    ],
    cta: "Get started free",
  },
  {
    name: "Vaultly Plus",
    price: "$39",
    cadence: "/ year",
    description: "For a full household of ownership.",
    features: [
      "Unlimited items",
      "Unlimited documents",
      "AI ownership assistant",
      "Advanced reminders",
      "Resale-ready reports",
      "Household sharing",
      "Automatic product recognition",
    ],
    cta: "Get started",
    highlighted: true,
  },
  {
    name: "Vaultly Lifetime",
    price: "$129",
    cadence: "one-time",
    description: "Pay once. Own it for as long as you own your things.",
    features: ["Everything in Plus", "One payment, no renewals", "Founding-member pricing"],
    cta: "Get started",
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20 sm:py-28">
      <Container>
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Own it — don&apos;t rent it
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">
            No forced monthly subscription. Start free, and pay once a year — or once, ever
            — only if Vaultly earns it.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <Card
              key={tier.name}
              className={cn(
                "flex flex-col p-7",
                tier.highlighted && "border-brand ring-1 ring-brand"
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-ink">{tier.name}</h3>
                {tier.highlighted && <Badge tone="brand">Most popular</Badge>}
              </div>
              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tracking-tight text-ink">{tier.price}</span>
                <span className="text-sm text-ink-faint">{tier.cadence}</span>
              </p>
              <p className="mt-2 text-sm text-ink-soft">{tier.description}</p>

              <ul className="mt-6 flex-1 space-y-3">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-ink-soft">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                    {feature}
                  </li>
                ))}
              </ul>

              <LinkButton
                href="/signup"
                variant={tier.highlighted ? "primary" : "secondary"}
                size="lg"
                className="mt-8 w-full"
              >
                {tier.cta}
              </LinkButton>
            </Card>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-ink-faint">
          Plus and Lifetime billing is launching soon — every account today starts on Free.
        </p>
      </Container>
    </section>
  );
}
