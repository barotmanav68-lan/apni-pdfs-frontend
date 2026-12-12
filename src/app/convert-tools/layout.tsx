import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Free Online File Converter – PDF, Word, Excel & Images",
  description:
    "Convert files between PDF, Word, Excel and image formats online for free. No signup, no watermarks. Fast and private document conversion on ApniPDF.",
  canonical: "/convert-tools",
  keywords: ["file converter", "document converter", "pdf converter", "online converter"],
});

export default function ConvertToolsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
