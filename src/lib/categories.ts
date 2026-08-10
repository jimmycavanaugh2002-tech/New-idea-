import type { Category, DocumentKind, TaskCategory } from "@prisma/client";
import { Bike, Camera, Car, Cpu, Package, Refrigerator, Sofa, Wrench, type LucideIcon } from "lucide-react";

export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  VEHICLE: Car,
  ELECTRONICS: Cpu,
  APPLIANCE: Refrigerator,
  FURNITURE: Sofa,
  TOOL: Wrench,
  BICYCLE: Bike,
  CAMERA: Camera,
  OTHER: Package,
};

export const CATEGORY_LABEL: Record<Category, string> = {
  VEHICLE: "Vehicle",
  ELECTRONICS: "Electronics",
  APPLIANCE: "Appliance",
  FURNITURE: "Furniture",
  TOOL: "Tool",
  BICYCLE: "Bicycle",
  CAMERA: "Camera",
  OTHER: "Other",
};

export const CATEGORY_OPTIONS: Category[] = [
  "VEHICLE",
  "ELECTRONICS",
  "APPLIANCE",
  "FURNITURE",
  "TOOL",
  "BICYCLE",
  "CAMERA",
  "OTHER",
];

export const TASK_CATEGORY_LABEL: Record<TaskCategory, string> = {
  REGISTRATION: "Registration",
  MAINTENANCE: "Maintenance",
  INSPECTION: "Inspection",
  RECALL: "Recall",
  OTHER: "Other",
};

export const TASK_CATEGORY_OPTIONS: TaskCategory[] = ["MAINTENANCE", "REGISTRATION", "INSPECTION", "RECALL", "OTHER"];

export const DOCUMENT_KIND_LABEL: Record<DocumentKind, string> = {
  RECEIPT: "Receipt",
  WARRANTY: "Warranty document",
  MANUAL: "Manual",
  PHOTO: "Photo",
  OTHER: "Other",
};

export const DOCUMENT_KIND_OPTIONS: DocumentKind[] = ["RECEIPT", "WARRANTY", "MANUAL", "PHOTO", "OTHER"];
