import {
  BellRing,
  FileText,
  History,
  MessageCircle,
  ScanLine,
  ShieldCheck,
  Users,
  LifeBuoy,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  available: boolean;
}

const FEATURES: Feature[] = [
  {
    icon: ScanLine,
    title: "Universal item scanner",
    description:
      "Photograph a receipt, product, or warranty card and Vaultly fills in the product, price, date, and retailer for you.",
    available: true,
  },
  {
    icon: ShieldCheck,
    title: "Warranty vault",
    description: "Upload warranty documents and Vaultly tracks expiration, coverage, and claim instructions.",
    available: true,
  },
  {
    icon: History,
    title: "Ownership timeline",
    description: "Every purchase, service, and reminder becomes a chronological history for that item.",
    available: true,
  },
  {
    icon: BellRing,
    title: '"What am I forgetting?"',
    description: "Vaultly scans everything you own and surfaces what actually needs attention, across your whole vault.",
    available: true,
  },
  {
    icon: MessageCircle,
    title: "AI ownership assistant",
    description:
      'Ask "is my fridge still under warranty?" or "what am I spending on my car?" and get a straight answer.',
    available: true,
  },
  {
    icon: FileText,
    title: "Resale-ready reports",
    description: "Prepare an item for sale with a clean, shareable ownership report for the buyer.",
    available: true,
  },
  {
    icon: Users,
    title: "Household mode",
    description: "Share a household vault across everyone in it, while each person keeps their own items.",
    available: false,
  },
  {
    icon: LifeBuoy,
    title: "Emergency inventory",
    description: "A private, exportable inventory of everything you own — for insurance, after a fire or flood.",
    available: false,
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="py-20 sm:py-28">
      <Container>
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            More than a warranty tracker
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">
            Warranty apps, subscription trackers, and document storage each solve one piece.
            Vaultly is the operating system for everything you own.
          </p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="bg-paper-raised p-7">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <feature.icon className="size-5" />
                </span>
                {!feature.available && <Badge tone="neutral">Coming soon</Badge>}
              </div>
              <h3 className="mt-4 font-semibold text-ink">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{feature.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
