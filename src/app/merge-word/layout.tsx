import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Merge Word – Combine DOCX Files Online Free",
  description:
    "Merge multiple Word DOCX files into one document online for free. No signup required. Fast, secure and private Word merging on ApniPDF.",
  canonical: "/merge-word",
  keywords: ["merge word", "combine docx", "join word files", "word merger online"],
});

export default function MergeWordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
