import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Terms of Service – ApniPDF Usage Terms",
  description:
    "Review ApniPDF's terms of service. Learn about acceptable use, limitations of liability and your rights when using our free online document tools.",
  canonical: "/terms",
  keywords: ["apnipdf terms", "terms of service", "usage terms apnipdf"],
});

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
