import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";
import { prisma } from "@/lib/db";
import { Container } from "@/components/ui/container";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, LinkButton } from "@/components/ui/button";
import { logout } from "@/app/actions/auth";
import { itemLimitFor } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Settings",
};

const PLAN_LABEL = { FREE: "Free", PLUS: "Vaultly Plus", LIFETIME: "Vaultly Lifetime" } as const;

export default async function SettingsPage() {
  const user = await requireUser();
  const itemCount = await prisma.item.count({ where: { userId: user.id, status: "ACTIVE" } });
  const limit = itemLimitFor(user.plan);

  return (
    <Container className="max-w-2xl space-y-6 py-10 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Settings</h1>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-ink">Account</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <Row label="Name" value={user.name ?? "—"} />
          <Row label="Email" value={user.email} />
          <Row
            label="Plan"
            value={
              <span className="flex items-center gap-2">
                <Badge tone={user.plan === "FREE" ? "neutral" : "brand"}>{PLAN_LABEL[user.plan]}</Badge>
                <span className="text-sm text-ink-faint">
                  {itemCount} item{itemCount === 1 ? "" : "s"}
                  {limit != null && ` / ${limit}`}
                </span>
              </span>
            }
          />
        </CardBody>
      </Card>

      {user.plan === "FREE" && (
        <Card>
          <CardBody className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-ink">Vaultly Plus</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Unlimited items, the AI assistant, household sharing, and resale reports.
              </p>
            </div>
            <LinkButton href="/#pricing" variant="secondary">
              View plans
            </LinkButton>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardBody className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-ink">Sign out</h2>
            <p className="mt-1 text-sm text-ink-soft">End your session on this device.</p>
          </div>
          <form action={logout}>
            <Button type="submit" variant="destructive">
              Sign out
            </Button>
          </form>
        </CardBody>
      </Card>
    </Container>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border pb-4 last:border-0 last:pb-0">
      <span className="text-sm text-ink-faint">{label}</span>
      <span className="font-medium text-ink">{value}</span>
    </div>
  );
}
