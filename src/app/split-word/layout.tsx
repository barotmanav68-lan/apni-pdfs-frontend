import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Split Word – Split DOCX into Pages or Sections",
  description:
    "Split a Word DOCX document into separate pages or sections online for free. No signup needed. Fast, private Word splitting on ApniPDF.",
  canonical: "/split-word",
  keywords: ["split word", "split docx", "word splitter", "separate word pages"],
});

export default function SplitWordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
