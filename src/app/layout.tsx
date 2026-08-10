import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Vaultly — Everything you own. Nothing you forget.",
    template: "%s · Vaultly",
  },
  description:
    "Vaultly is a personal ownership platform: track warranties, receipts, maintenance, and important deadlines for everything you own in one intelligent dashboard.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
