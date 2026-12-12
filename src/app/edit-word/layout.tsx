import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Edit Word – Edit DOCX Files Online Free",
  description:
    "Edit Word DOCX documents online for free. Modify text, formatting and content without installing Word. No signup required on ApniPDF.",
  canonical: "/edit-word",
  keywords: ["edit word", "docx editor online", "word editor", "modify docx", "online word editor"],
});

export default function EditWordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
