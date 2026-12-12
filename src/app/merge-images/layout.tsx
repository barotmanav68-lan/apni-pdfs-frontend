import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Merge Images – Combine Photos Online Free",
  description:
    "Merge multiple images side-by-side or vertically into one photo online for free. Supports JPG, PNG and WebP. No signup required on ApniPDF.",
  canonical: "/merge-images",
  keywords: ["merge images", "combine photos", "join images online", "image collage maker"],
});

export default function MergeImagesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
