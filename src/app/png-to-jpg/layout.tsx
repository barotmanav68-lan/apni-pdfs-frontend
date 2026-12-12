import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "PNG to JPG – Convert PNG to JPEG Online Free",
  description:
    "Convert PNG images to JPG or JPEG format online for free. Reduce file size while keeping good quality. No signup required on ApniPDF.",
  canonical: "/png-to-jpg",
  keywords: ["png to jpg", "png to jpeg", "convert png jpg", "compress image to jpg"],
});

export default function PngToJpgLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
