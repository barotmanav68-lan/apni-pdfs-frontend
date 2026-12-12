import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Split Excel – Split XLSX by Sheet or Rows Free",
  description:
    "Split an Excel XLSX file into separate workbooks by sheet or row range online for free. No signup required. Fast Excel splitting on ApniPDF.",
  canonical: "/split-excel",
  keywords: ["split excel", "split xlsx", "excel splitter", "separate excel sheets"],
});

export default function SplitExcelLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
