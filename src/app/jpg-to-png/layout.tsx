import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "JPG to PNG – Convert JPEG to PNG Online Free",
  description:
    "Convert JPG or JPEG images to PNG format online for free. Lossless conversion, transparent background support. No signup on ApniPDF.",
  canonical: "/jpg-to-png",
  keywords: ["jpg to png", "jpeg to png", "convert jpg png", "image format converter"],
});

export default function JpgToPngLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
