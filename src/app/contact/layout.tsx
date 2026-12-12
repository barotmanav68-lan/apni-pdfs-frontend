import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Contact Us – Get in Touch with ApniPDF",
  description:
    "Have a question or feedback about ApniPDF tools? Contact our team. We're here to help with PDF, Word, Excel and image tools.",
  canonical: "/contact",
  keywords: ["contact apnipdf", "apnipdf support", "get help apnipdf"],
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
