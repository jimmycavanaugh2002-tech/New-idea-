"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ItemStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { itemLimitFor } from "@/lib/plans";
import { AddDocumentSchema, AddTaskSchema, AddWarrantySchema, CreateItemSchema } from "@/lib/validation/items";

export interface ItemFormState {
  errors?: Record<string, string[] | undefined>;
  message?: string;
}

/** Fetches an item scoped to its owner, or null. Every mutation below re-checks
 * ownership itself rather than trusting the itemId a client sends. */
async function getOwnedItem(userId: string, itemId: string) {
  return prisma.item.findFirst({ where: { id: itemId, userId } });
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export async function createItem(_prevState: ItemFormState | undefined, formData: FormData): Promise<ItemFormState> {
  const user = await requireUser();

  const limit = itemLimitFor(user.plan);
  if (limit != null) {
    const count = await prisma.item.count({ where: { userId: user.id, status: "ACTIVE" } });
    if (count >= limit) {
      return { message: `You've reached the ${limit}-item Free limit. Upgrade to Vaultly Plus to add more.` };
    }
  }

  const validated = CreateItemSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    brand: formData.get("brand"),
    model: formData.get("model"),
    serialNumber: formData.get("serialNumber"),
    retailer: formData.get("retailer"),
    notes: formData.get("notes"),
    photoUrl: formData.get("photoUrl"),
    purchaseDate: formData.get("purchaseDate"),
    purchasePrice: formData.get("purchasePrice"),
    currentMileage: formData.get("currentMileage"),
    warrantyProvider: formData.get("warrantyProvider"),
    warrantyExpirationDate: formData.get("warrantyExpirationDate"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const data = validated.data;
  const now = new Date();
  const hasWarranty = Boolean(data.warrantyProvider || data.warrantyExpirationDate);

  const item = await prisma.item.create({
    data: {
      userId: user.id,
      name: data.name,
      category: data.category,
      brand: data.brand,
      model: data.model,
      serialNumber: data.serialNumber,
      retailer: data.retailer,
      notes: data.notes,
      photoUrl: data.photoUrl,
      purchaseDate: data.purchaseDate,
      purchasePrice: data.purchasePrice,
      currentMileage: data.currentMileage,
      warranties: hasWarranty
        ? {
            create: [
              {
                provider: data.warrantyProvider,
                expirationDate: data.warrantyExpirationDate,
                source: "manual",
              },
            ],
          }
        : undefined,
      timelineEvents: {
        create: [
          { kind: "purchased", title: "Added to Vaultly", occurredAt: data.purchaseDate ?? now },
          ...(hasWarranty ? [{ kind: "warranty_registered", title: "Warranty registered", occurredAt: now }] : []),
        ],
      },
    },
  });

  revalidatePath("/dashboard");
  redirect(`/items/${item.id}`);
}

export async function addTask(_prevState: ItemFormState | undefined, formData: FormData): Promise<ItemFormState> {
  const user = await requireUser();
  const itemId = String(formData.get("itemId") ?? "");

  const item = await getOwnedItem(user.id, itemId);
  if (!item) {
    return { message: "That item couldn't be found." };
  }

  const validated = AddTaskSchema.safeParse({
    itemId,
    title: formData.get("title"),
    category: formData.get("category"),
    dueDate: formData.get("dueDate"),
    dueMileage: formData.get("dueMileage"),
    notes: formData.get("notes"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const data = validated.data;
  await prisma.ownershipTask.create({
    data: {
      itemId: item.id,
      title: data.title,
      category: data.category,
      dueDate: data.dueDate,
      dueMileage: data.dueMileage,
      notes: data.notes,
    },
  });

  revalidatePath(`/items/${item.id}`);
  revalidatePath("/dashboard");
  return {};
}

export async function completeTask(formData: FormData): Promise<void> {
  const user = await requireUser();
  const taskId = String(formData.get("taskId") ?? "");

  const task = await prisma.ownershipTask.findFirst({
    where: { id: taskId, item: { userId: user.id } },
    include: { item: true },
  });
  if (!task) return;

  const now = new Date();
  const isRecurring = Boolean(task.intervalDays || task.intervalMiles);

  await prisma.ownershipTask.update({
    where: { id: task.id },
    data: isRecurring
      ? {
          lastDoneDate: now,
          lastDoneMileage: task.item.currentMileage,
          dueDate: task.intervalDays ? addDays(task.dueDate ?? now, task.intervalDays) : task.dueDate,
          dueMileage:
            task.intervalMiles && task.dueMileage != null ? task.dueMileage + task.intervalMiles : task.dueMileage,
          completedAt: null,
        }
      : {
          completedAt: now,
          lastDoneDate: now,
          lastDoneMileage: task.item.currentMileage,
        },
  });

  await prisma.timelineEvent.create({
    data: {
      itemId: task.itemId,
      kind: "maintenance",
      title: `Completed: ${task.title}`,
      occurredAt: now,
    },
  });

  revalidatePath(`/items/${task.itemId}`);
  revalidatePath("/dashboard");
}

export async function addWarranty(_prevState: ItemFormState | undefined, formData: FormData): Promise<ItemFormState> {
  const user = await requireUser();
  const itemId = String(formData.get("itemId") ?? "");

  const item = await getOwnedItem(user.id, itemId);
  if (!item) {
    return { message: "That item couldn't be found." };
  }

  const validated = AddWarrantySchema.safeParse({
    itemId,
    provider: formData.get("provider"),
    coverageSummary: formData.get("coverageSummary"),
    expirationDate: formData.get("expirationDate"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const data = validated.data;
  await prisma.warranty.create({
    data: {
      itemId: item.id,
      provider: data.provider,
      coverageSummary: data.coverageSummary,
      expirationDate: data.expirationDate,
      source: "manual",
    },
  });

  await prisma.timelineEvent.create({
    data: { itemId: item.id, kind: "warranty_registered", title: "Warranty registered", occurredAt: new Date() },
  });

  revalidatePath(`/items/${item.id}`);
  revalidatePath("/dashboard");
  return {};
}

export async function addDocument(_prevState: ItemFormState | undefined, formData: FormData): Promise<ItemFormState> {
  const user = await requireUser();
  const itemId = String(formData.get("itemId") ?? "");

  const item = await getOwnedItem(user.id, itemId);
  if (!item) {
    return { message: "That item couldn't be found." };
  }

  const validated = AddDocumentSchema.safeParse({
    itemId,
    kind: formData.get("kind"),
    fileUrl: formData.get("fileUrl"),
    originalName: formData.get("originalName"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const data = validated.data;
  await prisma.document.create({
    data: {
      itemId: item.id,
      kind: data.kind,
      fileUrl: data.fileUrl,
      originalName: data.originalName,
    },
  });

  await prisma.timelineEvent.create({
    data: {
      itemId: item.id,
      kind: "document_added",
      title: `Added document${data.originalName ? `: ${data.originalName}` : ""}`,
      occurredAt: new Date(),
    },
  });

  revalidatePath(`/items/${item.id}`);
  return {};
}

export async function setItemStatus(formData: FormData): Promise<void> {
  const user = await requireUser();
  const itemId = String(formData.get("itemId") ?? "");
  const status = String(formData.get("status") ?? "") as ItemStatus;

  if (!["ACTIVE", "SOLD", "ARCHIVED"].includes(status)) return;

  const item = await getOwnedItem(user.id, itemId);
  if (!item) return;

  await prisma.item.update({ where: { id: item.id }, data: { status } });

  revalidatePath(`/items/${item.id}`);
  revalidatePath("/dashboard");
  redirect("/dashboard");
}
