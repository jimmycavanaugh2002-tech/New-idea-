import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { aiEnabled } from "@/lib/ai/client";
import { ItemForm } from "./item-form";

export const metadata: Metadata = {
  title: "Add an item",
};

export default function NewItemPage() {
  return (
    <Container className="max-w-2xl py-10 sm:py-14">
      <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Add an item</h1>
      <p className="mt-2 text-ink-soft">
        Snap a photo of a receipt or product, or enter the details yourself.
      </p>

      <div className="mt-8">
        <ItemForm aiEnabled={aiEnabled()} />
      </div>
    </Container>
  );
}
