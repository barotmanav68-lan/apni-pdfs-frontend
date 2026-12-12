import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Word to PDF – Convert DOCX to PDF Online Free",
  description:
    "Convert Word DOCX files to PDF online for free. Preserves formatting, fonts and layout. No signup, no watermarks. Fast Word to PDF on ApniPDF.",
  canonical: "/word-to-pdf",
  keywords: ["word to pdf", "docx to pdf", "convert word to pdf", "word to pdf converter"],
});

export default function WordToPdfLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
