"use client";

import { useActionState, useState } from "react";
import { Plus } from "lucide-react";
import { addTask, type ItemFormState } from "@/app/actions/items";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { TASK_CATEGORY_LABEL, TASK_CATEGORY_OPTIONS } from "@/lib/categories";

export function AddTaskForm({ itemId }: { itemId: string }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<ItemFormState | undefined, FormData>(addTask, undefined);

  // Close the form once a submission succeeds, without an effect: track the
  // state reference we've already reacted to and adjust `open` during render
  // (see "You Might Not Need An Effect" in the React docs).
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
        Add a task
      </Button>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-[var(--radius-control)] border border-border bg-paper-sunken p-4"
    >
      <input type="hidden" name="itemId" value={itemId} />
      <Field label="Title" htmlFor="task-title" required error={state?.errors?.title?.[0]}>
        <Input id="task-title" name="title" placeholder="Tire rotation" required />
      </Field>
      <Field label="Category" htmlFor="task-category" required error={state?.errors?.category?.[0]}>
        <Select id="task-category" name="category" defaultValue="MAINTENANCE">
          {TASK_CATEGORY_OPTIONS.map((category) => (
            <option key={category} value={category}>
              {TASK_CATEGORY_LABEL[category]}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Due date" htmlFor="task-due-date" error={state?.errors?.dueDate?.[0]}>
          <Input id="task-due-date" name="dueDate" type="date" />
        </Field>
        <Field label="Due mileage" htmlFor="task-due-mileage" error={state?.errors?.dueMileage?.[0]}>
          <Input id="task-due-mileage" name="dueMileage" type="number" min="0" />
        </Field>
      </div>
      {state?.message && <p className="text-sm text-bad">{state.message}</p>}
      <div className="flex gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Adding…" : "Add task"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
