import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Image to WebP – Convert JPG & PNG to WebP Free",
  description:
    "Convert JPG, PNG or GIF images to WebP format online for free. Smaller file sizes for faster websites. No signup needed on ApniPDF.",
  canonical: "/image-to-webp",
  keywords: ["image to webp", "jpg to webp", "png to webp", "convert webp", "webp converter"],
});

export default function ImageToWebpLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
