import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "PDF to Word – Convert PDF to DOCX Online Free",
  description:
    "Convert PDF files to editable Word DOCX documents online for free. Accurate formatting, no signup, no watermarks. Fast PDF to Word on ApniPDF.",
  canonical: "/pdf-to-word",
  keywords: ["pdf to word", "pdf to docx", "convert pdf to word", "pdf to word converter"],
});

export default function PdfToWordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
