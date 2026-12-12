import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Merge Excel – Combine XLSX Spreadsheets Online Free",
  description:
    "Merge multiple Excel XLSX workbooks or sheets into one file online for free. No signup, no watermarks. Fast Excel merging on ApniPDF.",
  canonical: "/merge-excel",
  keywords: ["merge excel", "combine xlsx", "join excel files", "excel merger online"],
});

export default function MergeExcelLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
