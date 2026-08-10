"use client";

import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import type { Document } from "@prisma/client";
import { FileText, Plus, Upload } from "lucide-react";
import { addDocument, type ItemFormState } from "@/app/actions/items";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/field";
import { DOCUMENT_KIND_LABEL, DOCUMENT_KIND_OPTIONS } from "@/lib/categories";
import { formatShortDate } from "@/lib/format";

const MAX_FILE_BYTES = 8_000_000;

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.readAsDataURL(file);
  });
}

export function DocumentList({ itemId, documents }: { itemId: string; documents: Document[] }) {
  const [open, setOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [state, formAction, pending] = useActionState<ItemFormState | undefined, FormData>(addDocument, undefined);

  // See AddTaskForm for why this avoids useEffect for the state updates.
  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (state !== undefined && !state.errors && !state.message) {
      setOpen(false);
      setFileUrl(null);
      setFileName(null);
    }
  }

  // The native file input can't be controlled via `value`, so clearing its
  // selection (after a successful upload) is a real external-system sync —
  // that belongs in an effect, unlike the state resets above.
  useEffect(() => {
    if (fileUrl === null && fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [fileUrl]);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError("That file is too large — try one under 8MB.");
      return;
    }
    setFileError(null);
    setFileName(file.name);
    setFileUrl(await fileToDataUrl(file));
  }

  return (
    <div>
      {documents.length === 0 ? (
        <p className="text-sm text-ink-faint">No documents yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {documents.map((doc) => (
            <li key={doc.id} className="flex items-center justify-between gap-3 py-3">
              <a
                href={doc.fileUrl}
                download={doc.originalName ?? undefined}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 items-center gap-2.5 text-sm text-ink hover:text-brand"
              >
                <FileText className="size-4 shrink-0 text-ink-faint" />
                <span className="truncate font-medium">{doc.originalName ?? DOCUMENT_KIND_LABEL[doc.kind]}</span>
              </a>
              <span className="shrink-0 text-xs text-ink-faint">
                {DOCUMENT_KIND_LABEL[doc.kind]} · {formatShortDate(doc.uploadedAt)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4">
        {!open ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Add document
          </Button>
        ) : (
          <form
            action={formAction}
            className="space-y-4 rounded-[var(--radius-control)] border border-border bg-paper-sunken p-4"
          >
            <input type="hidden" name="itemId" value={itemId} />
            <input type="hidden" name="fileUrl" value={fileUrl ?? ""} />
            <input type="hidden" name="originalName" value={fileName ?? ""} />

            <Field label="Type" htmlFor="doc-kind">
              <Select id="doc-kind" name="kind" defaultValue="RECEIPT">
                {DOCUMENT_KIND_OPTIONS.map((kind) => (
                  <option key={kind} value={kind}>
                    {DOCUMENT_KIND_LABEL[kind]}
                  </option>
                ))}
              </Select>
            </Field>

            <div>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-control)] border border-dashed border-border-strong px-4 py-3 text-sm text-ink-soft transition-colors hover:border-brand">
                <Upload className="size-4" />
                {fileName ?? "Choose a file"}
                <input ref={fileInputRef} type="file" className="sr-only" onChange={handleFile} />
              </label>
              {fileError && <p className="mt-1 text-xs text-bad">{fileError}</p>}
              {state?.errors?.fileUrl?.[0] && !fileError && (
                <p className="mt-1 text-xs text-bad">{state.errors.fileUrl[0]}</p>
              )}
            </div>

            {state?.message && <p className="text-sm text-bad">{state.message}</p>}

            <div className="flex gap-3">
              <Button type="submit" size="sm" disabled={pending || !fileUrl}>
                {pending ? "Uploading…" : "Upload"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setOpen(false);
                  setFileUrl(null);
                  setFileName(null);
                  setFileError(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
