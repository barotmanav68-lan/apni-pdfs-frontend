import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import HomeDropzone from "@/components/home/HomeDropzone";
import ToolsSection from "@/components/home/ToolsSection";
import PdfToolsBanner from "@/components/home/PdfToolsBanner";
import FaqSection from "@/components/home/FaqSection";
import { FAQ_DATA } from "@/data/faq";
import { buildMetadata } from "@/lib/metadata";
import { JsonLd, buildFaqSchema } from "@/lib/jsonld";

export const metadata: Metadata = buildMetadata({
  title: "Free Online PDF, Word, Excel & Image Tools",
  description:
    "ApniPDF is your 100% free online document suite. Merge, split, compress, convert and edit PDFs, Word files, Excel spreadsheets and images — no signup, no watermarks, fully private.",
  canonical: "/",
});

const HOME_FAQ_SCHEMA = buildFaqSchema(
  FAQ_DATA.map((item) => ({
    question: item.question,
    answer: item.answer,
  }))
);

export default function Home() {
  return (
    <main className="flex-1 bg-gray-50/50 min-h-screen">
      <JsonLd schema={HOME_FAQ_SCHEMA} />
      {/* Hero Header */}
      <Hero />

      {/* Featured Quick Upload Dropzone */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 -mt-2 mb-14 max-w-5xl">
        <HomeDropzone />
      </section>

      {/* Tools Section with Category Tabs & Tool Cards */}
      <ToolsSection />

      {/* PDF Feature Banner */}
      <PdfToolsBanner imageSrc="/images/pdf.webp" />

      {/* FAQ Accordion Section */}
      <FaqSection />
    </main>
  );
}
