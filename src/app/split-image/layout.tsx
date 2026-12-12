import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Split Image – Slice Images into Parts Online Free",
  description:
    "Split any image into equal parts, rows or columns online for free. Great for social media grids. Supports JPG, PNG and WebP on ApniPDF.",
  canonical: "/split-image",
  keywords: ["split image", "slice image", "image splitter", "image grid cutter"],
});

export default function SplitImageLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
