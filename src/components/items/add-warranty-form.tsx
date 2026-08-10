"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { addWarranty, type ItemFormState } from "@/app/actions/items";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function AddWarrantyForm({ itemId }: { itemId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ItemFormState | undefined, FormData>(addWarranty, undefined);

  // See AddTaskForm for why this avoids useEffect.
  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (state !== undefined && !state.errors && !state.message) {
      setOpen(false);
    }
  }

  if (!open) {
    return (
      <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        Add warranty
      </Button>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-[var(--radius-control)] border border-border bg-paper-sunken p-4"
    >
      <input type="hidden" name="itemId" value={itemId} />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Provider" htmlFor="warranty-provider" error={state?.errors?.provider?.[0]}>
          <Input id="warranty-provider" name="provider" placeholder="Manufacturer" />
        </Field>
        <Field label="Expires" htmlFor="warranty-expiration" error={state?.errors?.expirationDate?.[0]}>
          <Input id="warranty-expiration" name="expirationDate" type="date" />
        </Field>
      </div>
      {state?.message && <p className="text-sm text-bad">{state.message}</p>}
      <div className="flex gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Adding…" : "Add warranty"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
