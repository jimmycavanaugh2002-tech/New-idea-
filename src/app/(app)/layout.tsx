import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth/dal";
import { AppNav } from "@/components/app/app-nav";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-dvh bg-paper">
      <AppNav user={user} />
      <main>{children}</main>
    </div>
  );
}
