import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "WebP to JPG – Convert WebP to JPEG Online Free",
  description:
    "Convert WebP images to JPG or JPEG format online for free. Widely compatible output for any device or platform. No signup on ApniPDF.",
  canonical: "/webp-to-jpg",
  keywords: ["webp to jpg", "webp to jpeg", "convert webp to jpg", "webp image converter"],
});

export default function WebpToJpgLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
