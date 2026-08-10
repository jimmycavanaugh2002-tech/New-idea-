"use client";

import { useActionState } from "react";
import { signup, type AuthFormState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function SignupForm() {
  const [state, formAction, pending] = useActionState<AuthFormState | undefined, FormData>(signup, undefined);

  return (
    <form action={formAction} className="space-y-5">
      <Field label="Name" htmlFor="name" error={state?.errors?.name?.[0]}>
        <Input id="name" name="name" type="text" autoComplete="name" placeholder="Jimmy Cavanaugh" required />
      </Field>
      <Field label="Email" htmlFor="email" error={state?.errors?.email?.[0]}>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </Field>
      <Field
        label="Password"
        htmlFor="password"
        error={state?.errors?.password?.[0]}
        hint={!state?.errors?.password ? "At least 8 characters, with a letter and a number." : undefined}
      >
        <Input id="password" name="password" type="password" autoComplete="new-password" required />
      </Field>
      {state?.message && (
        <p className="text-sm text-bad" role="alert">
          {state.message}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-xs text-ink-faint">
        Free for up to 25 items. No credit card required.
      </p>
    </form>
  );
}
