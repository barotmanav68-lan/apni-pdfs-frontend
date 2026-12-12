import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Split PDF – Extract Pages from PDF Online Free",
  description:
    "Split a PDF into individual pages or extract specific page ranges online for free. No signup required. Fast, private PDF splitting on ApniPDF.",
  canonical: "/split-pdf",
  keywords: ["split pdf", "extract pdf pages", "pdf splitter", "separate pdf pages"],
});

export default function SplitPdfLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
