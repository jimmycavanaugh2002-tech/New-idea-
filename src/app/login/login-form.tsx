"use client";

import { useActionState } from "react";
import { login, loginAsDemo, type AuthFormState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState<AuthFormState | undefined, FormData>(login, undefined);
  const [, demoAction, demoPending] = useActionState<AuthFormState | undefined, FormData>(loginAsDemo, undefined);

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-5">
        {next && <input type="hidden" name="next" value={next} />}
        <Field label="Email" htmlFor="email" error={state?.errors?.email?.[0]}>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </Field>
        <Field label="Password" htmlFor="password" error={state?.errors?.password?.[0]}>
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </Field>
        {state?.message && (
          <p className="text-sm text-bad" role="alert">
            {state.message}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-ink-faint">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>

      <form action={demoAction}>
        <Button type="submit" variant="secondary" size="lg" className="w-full" disabled={demoPending}>
          {demoPending ? "Loading demo…" : "Try the live demo"}
        </Button>
      </form>
    </div>
  );
}
