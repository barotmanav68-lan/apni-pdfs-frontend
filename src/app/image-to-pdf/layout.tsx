import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Image to PDF – Convert JPG & PNG to PDF Free",
  description:
    "Convert JPG, PNG or WebP images to PDF online for free. Combine multiple images into one PDF. No signup, no watermarks on ApniPDF.",
  canonical: "/image-to-pdf",
  keywords: ["image to pdf", "jpg to pdf", "png to pdf", "photos to pdf", "convert image pdf"],
});

export default function ImageToPdfLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
