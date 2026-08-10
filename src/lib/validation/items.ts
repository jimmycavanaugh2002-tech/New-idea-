import * as z from "zod";
import { CATEGORY_OPTIONS, DOCUMENT_KIND_OPTIONS, TASK_CATEGORY_OPTIONS } from "@/lib/categories";

// FormData.get() returns null (not undefined) for a field that wasn't submitted
// at all — e.g. an optional input that isn't rendered, like photoUrl or
// currentMileage. Treat null the same as a blank string: absent.
function isBlank(val: unknown): boolean {
  return val == null || (typeof val === "string" && val.trim() === "");
}

export function optionalString(max = 200) {
  return z.preprocess((val) => (isBlank(val) ? undefined : val), z.string().trim().max(max).optional());
}

export function optionalNumber(opts: { positive?: boolean } = {}) {
  return z.preprocess((val) => {
    if (isBlank(val) || typeof val !== "string") return undefined;
    const num = Number(val);
    return Number.isFinite(num) ? num : val;
  }, (opts.positive ? z.number().positive({ error: "Must be a positive number" }) : z.number()).optional());
}

export function optionalDate() {
  return z.preprocess((val) => {
    if (isBlank(val) || typeof val !== "string") return undefined;
    const date = new Date(val);
    return Number.isNaN(date.getTime()) ? val : date;
  }, z.date({ error: "Enter a valid date" }).optional());
}

export const CreateItemSchema = z.object({
  name: z.string().trim().min(1, { error: "Name is required." }).max(200),
  category: z.enum(CATEGORY_OPTIONS, { error: "Choose a category." }),
  brand: optionalString(120),
  model: optionalString(120),
  serialNumber: optionalString(200),
  retailer: optionalString(120),
  notes: optionalString(2000),
  photoUrl: optionalString(8_000_000),
  purchaseDate: optionalDate(),
  purchasePrice: optionalNumber({ positive: true }),
  currentMileage: optionalNumber({ positive: true }),
  warrantyProvider: optionalString(120),
  warrantyExpirationDate: optionalDate(),
});

export type CreateItemInput = z.infer<typeof CreateItemSchema>;

export const AddTaskSchema = z
  .object({
    itemId: z.string().min(1),
    title: z.string().trim().min(1, { error: "Title is required." }).max(200),
    category: z.enum(TASK_CATEGORY_OPTIONS, { error: "Choose a category." }),
    dueDate: optionalDate(),
    dueMileage: optionalNumber({ positive: true }),
    notes: optionalString(2000),
  })
  .refine((data) => data.category === "RECALL" || data.dueDate || data.dueMileage, {
    error: "Add a due date or a due mileage.",
    path: ["dueDate"],
  });

export const AddDocumentSchema = z.object({
  itemId: z.string().min(1),
  kind: z.enum(DOCUMENT_KIND_OPTIONS, { error: "Choose a document type." }),
  fileUrl: z.string().min(1, { error: "Choose a file." }).max(8_000_000),
  originalName: optionalString(300),
});

export const AddWarrantySchema = z.object({
  itemId: z.string().min(1),
  provider: optionalString(120),
  coverageSummary: optionalString(2000),
  expirationDate: optionalDate(),
});
