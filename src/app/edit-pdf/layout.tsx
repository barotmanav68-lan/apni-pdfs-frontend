import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Edit PDF – Annotate & Modify PDF Online Free",
  description:
    "Edit PDF files online for free. Add text, annotations and markups to any PDF without software. No signup, fully private on ApniPDF.",
  canonical: "/edit-pdf",
  keywords: ["edit pdf", "pdf editor online", "annotate pdf", "modify pdf", "pdf text editor"],
});

export default function EditPdfLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
