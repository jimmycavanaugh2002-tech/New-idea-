import { Vault } from "lucide-react";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight text-ink", className)}>
      <span className="inline-flex size-7 items-center justify-center rounded-lg bg-brand text-brand-ink">
        <Vault className="size-4" strokeWidth={2.25} />
      </span>
      Vaultly
    </span>
  );
}
