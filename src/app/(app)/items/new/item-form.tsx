"use client";

import { useActionState, useRef, useState, type ChangeEvent } from "react";
import { Camera, Loader2, Sparkles, X } from "lucide-react";
import { createItem, type ItemFormState } from "@/app/actions/items";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { CATEGORY_LABEL, CATEGORY_OPTIONS } from "@/lib/categories";
import type { Category } from "@prisma/client";
import type { ExtractedItem } from "@/lib/ai/extract";

const MAX_PHOTO_BYTES = 6_000_000;

type Fields = {
  name: string;
  category: Category;
  brand: string;
  model: string;
  serialNumber: string;
  retailer: string;
  purchaseDate: string;
  purchasePrice: string;
  currentMileage: string;
  warrantyProvider: string;
  warrantyExpirationDate: string;
  notes: string;
};

const EMPTY_FIELDS: Fields = {
  name: "",
  category: "OTHER",
  brand: "",
  model: "",
  serialNumber: "",
  retailer: "",
  purchaseDate: "",
  purchasePrice: "",
  currentMileage: "",
  warrantyProvider: "",
  warrantyExpirationDate: "",
  notes: "",
};

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.readAsDataURL(file);
  });
}

function addMonths(dateStr: string, months: number): string {
  const date = new Date(`${dateStr}T00:00:00`);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

export function ItemForm({ aiEnabled }: { aiEnabled: boolean }) {
  const [state, formAction, pending] = useActionState<ItemFormState | undefined, FormData>(createItem, undefined);
  const [fields, setFields] = useState<Fields>(EMPTY_FIELDS);
  const [photo, setPhoto] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanned, setScanned] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function handlePhotoSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_PHOTO_BYTES) {
      setScanError("That photo is too large — try one under 6MB.");
      return;
    }

    setScanError(null);
    setScanned(false);
    const dataUrl = await fileToDataUrl(file);
    setPhoto(dataUrl);

    if (!aiEnabled) return;

    setScanning(true);
    try {
      const res = await fetch("/api/ai/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: dataUrl }),
      });
      const json: { ok: true; data: ExtractedItem } | { ok: false; message: string } = await res.json();

      if (!json.ok) {
        setScanError(json.message);
        return;
      }

      applyExtraction(json.data);
      setScanned(true);
    } catch {
      setScanError("Couldn't reach the AI scanner. Enter the details below instead.");
    } finally {
      setScanning(false);
    }
  }

  function applyExtraction(data: ExtractedItem) {
    setFields((prev) => {
      const next: Fields = {
        ...prev,
        name: data.name ?? prev.name,
        category: (data.category as Category | undefined) ?? prev.category,
        brand: data.brand ?? prev.brand,
        model: data.model ?? prev.model,
        serialNumber: data.serialNumber ?? prev.serialNumber,
        retailer: data.retailer ?? prev.retailer,
        purchaseDate: data.purchaseDate ?? prev.purchaseDate,
        purchasePrice: data.purchasePrice != null ? String(data.purchasePrice) : prev.purchasePrice,
        warrantyProvider: data.warrantyProvider ?? prev.warrantyProvider,
        warrantyExpirationDate: prev.warrantyExpirationDate,
      };

      const purchaseDate = data.purchaseDate ?? prev.purchaseDate;
      if (data.warrantyMonths && purchaseDate && !prev.warrantyExpirationDate) {
        next.warrantyExpirationDate = addMonths(purchaseDate, data.warrantyMonths);
      }

      return next;
    });
  }

  function clearPhoto() {
    setPhoto(null);
    setScanned(false);
    setScanError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <form action={formAction} className="space-y-8">
      {photo && <input type="hidden" name="photoUrl" value={photo} />}

      <Card className="p-6">
        <h2 className="font-semibold text-ink">Photo</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {aiEnabled
            ? "A photo of the receipt, product, or serial number lets Vaultly fill in the details for you."
            : "Add a photo for your records. AI auto-fill isn't enabled on this deployment — enter the details below."}
        </p>

        <div className="mt-4">
          {photo ? (
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview, not an optimizable remote asset */}
              <img src={photo} alt="Selected item" className="size-20 rounded-lg border border-border object-cover" />
              <div className="flex-1 text-sm">
                {scanning && (
                  <p className="flex items-center gap-2 text-ink-soft">
                    <Loader2 className="size-4 animate-spin" /> Reading image…
                  </p>
                )}
                {!scanning && scanned && (
                  <p className="flex items-center gap-2 text-good">
                    <Sparkles className="size-4" /> Filled in what we could find — check it below.
                  </p>
                )}
                {!scanning && scanError && <p className="text-warn">{scanError}</p>}
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={clearPhoto} aria-label="Remove photo">
                <X className="size-4" />
              </Button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-control)] border border-dashed border-border-strong px-6 py-10 text-center transition-colors hover:border-brand hover:bg-brand-soft/40">
              <Camera className="size-6 text-ink-faint" />
              <span className="text-sm font-medium text-ink">Upload a photo</span>
              <span className="text-xs text-ink-faint">Receipt, product, or warranty card — PNG, JPEG, or WebP</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={handlePhotoSelected}
              />
            </label>
          )}
        </div>
      </Card>

      <Card className="space-y-5 p-6">
        <h2 className="font-semibold text-ink">Item details</h2>

        <Field label="Name" htmlFor="name" required error={state?.errors?.name?.[0]}>
          <Input
            id="name"
            name="name"
            required
            placeholder="MacBook Pro 14-inch"
            value={fields.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" htmlFor="category" required error={state?.errors?.category?.[0]}>
            <Select id="category" name="category" value={fields.category} onChange={(e) => set("category", e.target.value as Category)}>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {CATEGORY_LABEL[option]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Brand" htmlFor="brand" error={state?.errors?.brand?.[0]}>
            <Input id="brand" name="brand" value={fields.brand} onChange={(e) => set("brand", e.target.value)} />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Model" htmlFor="model" error={state?.errors?.model?.[0]}>
            <Input id="model" name="model" value={fields.model} onChange={(e) => set("model", e.target.value)} />
          </Field>
          <Field label="Serial number" htmlFor="serialNumber" error={state?.errors?.serialNumber?.[0]}>
            <Input
              id="serialNumber"
              name="serialNumber"
              value={fields.serialNumber}
              onChange={(e) => set("serialNumber", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Purchase date" htmlFor="purchaseDate" error={state?.errors?.purchaseDate?.[0]}>
            <Input
              id="purchaseDate"
              name="purchaseDate"
              type="date"
              value={fields.purchaseDate}
              onChange={(e) => set("purchaseDate", e.target.value)}
            />
          </Field>
          <Field label="Purchase price" htmlFor="purchasePrice" error={state?.errors?.purchasePrice?.[0]}>
            <Input
              id="purchasePrice"
              name="purchasePrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="1899"
              value={fields.purchasePrice}
              onChange={(e) => set("purchasePrice", e.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Retailer" htmlFor="retailer" error={state?.errors?.retailer?.[0]}>
            <Input id="retailer" name="retailer" value={fields.retailer} onChange={(e) => set("retailer", e.target.value)} />
          </Field>
          {fields.category === "VEHICLE" && (
            <Field label="Current mileage" htmlFor="currentMileage" error={state?.errors?.currentMileage?.[0]}>
              <Input
                id="currentMileage"
                name="currentMileage"
                type="number"
                min="0"
                value={fields.currentMileage}
                onChange={(e) => set("currentMileage", e.target.value)}
              />
            </Field>
          )}
        </div>
      </Card>

      <Card className="space-y-5 p-6">
        <div>
          <h2 className="font-semibold text-ink">Warranty</h2>
          <p className="mt-1 text-sm text-ink-soft">Optional — you can add this later from the item page.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Provider" htmlFor="warrantyProvider" error={state?.errors?.warrantyProvider?.[0]}>
            <Input
              id="warrantyProvider"
              name="warrantyProvider"
              placeholder="Apple"
              value={fields.warrantyProvider}
              onChange={(e) => set("warrantyProvider", e.target.value)}
            />
          </Field>
          <Field
            label="Expires"
            htmlFor="warrantyExpirationDate"
            error={state?.errors?.warrantyExpirationDate?.[0]}
          >
            <Input
              id="warrantyExpirationDate"
              name="warrantyExpirationDate"
              type="date"
              value={fields.warrantyExpirationDate}
              onChange={(e) => set("warrantyExpirationDate", e.target.value)}
            />
          </Field>
        </div>
      </Card>

      <Card className="space-y-3 p-6">
        <Field label="Notes" htmlFor="notes" error={state?.errors?.notes?.[0]}>
          <Textarea
            id="notes"
            name="notes"
            placeholder="Anything else worth remembering about this item."
            value={fields.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </Field>
      </Card>

      {state?.message && (
        <p className="rounded-[var(--radius-control)] border border-bad/30 bg-bad-soft px-4 py-3 text-sm text-bad" role="alert">
          {state.message}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Adding to vault…" : "Add to vault"}
      </Button>
    </form>
  );
}
