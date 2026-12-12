import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy – How ApniPDF Handles Your Data",
  description:
    "Read ApniPDF's privacy policy. We never store your files. All document processing is ephemeral and your data stays private and secure.",
  canonical: "/privacy",
  keywords: ["apnipdf privacy", "file privacy policy", "data security apnipdf"],
});

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
