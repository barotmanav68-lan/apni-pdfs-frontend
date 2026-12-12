import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Free Excel Tools – Merge, Split & Edit XLSX",
  description:
    "Free online Excel tools. Merge multiple XLSX files, split spreadsheets by sheet or rows, and edit workbooks online. No signup needed on ApniPDF.",
  canonical: "/excel-tools",
  keywords: ["excel tools", "xlsx converter", "merge excel", "split excel", "online spreadsheet"],
});

export default function ExcelToolsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
