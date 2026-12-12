import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Merge PDF – Combine PDF Files Online Free",
  description:
    "Merge multiple PDF files into one document online for free. No signup, no watermarks. Fast, secure and private PDF merging on ApniPDF.",
  canonical: "/merge-pdf",
  keywords: ["merge pdf", "combine pdf", "join pdf files", "pdf merger online"],
});

export default function MergePdfLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
