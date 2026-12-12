import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Free Word Tools – Convert, Merge & Split DOCX",
  description:
    "Free online Word document tools. Convert Word to PDF, merge or split DOCX files, and edit Word documents online. No signup required on ApniPDF.",
  canonical: "/word-tools",
  keywords: ["word tools", "docx converter", "word to pdf", "merge word", "split word"],
});

export default function WordToolsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
