import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Free Image Tools – Convert, Merge & Split Images",
  description:
    "Free online image tools. Convert JPG, PNG, WebP, merge or split images, and turn photos into PDFs. Fast, private, no signup on ApniPDF.",
  canonical: "/image-tools",
  keywords: ["image tools", "image converter", "jpg to png", "image to pdf", "webp converter"],
});

export default function ImageToolsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
