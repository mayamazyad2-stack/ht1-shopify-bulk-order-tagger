import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Bulk Order Tagger",
  description: "Tag Shopify orders in bulk by order number (multi-store).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
