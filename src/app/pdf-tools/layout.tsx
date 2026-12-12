import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Free PDF Tools – Merge, Split, Convert & Edit",
  description:
    "All free PDF tools in one place. Merge, split, compress, convert and edit PDFs online without signup. Fast, private and secure on ApniPDF.",
  canonical: "/pdf-tools",
  keywords: ["pdf tools", "free pdf", "online pdf editor", "pdf converter"],
});

export default function PdfToolsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
