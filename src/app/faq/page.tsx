import type { Metadata } from "next";
import Link from "next/link";
import FaqSection from "@/components/home/FaqSection";
import { FAQ_DATA } from "@/data/faq";
import { buildMetadata } from "@/lib/metadata";
import { JsonLd, buildBreadcrumbSchema, buildFaqSchema } from "@/lib/jsonld";

export const metadata: Metadata = buildMetadata({
  title: "FAQ – Frequently Asked Questions",
  description:
    "Answers to common questions about ApniPDF tools, file limits, security, free usage and supported formats for PDF, Word, Excel and images.",
  canonical: "/faq",
  keywords: ["faq", "help", "apnipdf questions", "file size limit", "supported formats"],
});

const FAQ_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "FAQ", path: "/faq" },
  ]),
  buildFaqSchema(
    FAQ_DATA.map((item) => ({
      question: item.question,
      answer: item.answer,
    }))
  ),
];

export default function FaqPage() {
  return (
    <main className="flex-1 bg-white min-h-screen">
      <JsonLd schema={FAQ_JSON_LD} />
      {/* Top Breadcrumb Header */}
      <div className="border-b border-gray-100 bg-[#fbf5f3]/30 py-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <Link href="/" className="hover:text-[#6e3c2e] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#6e3c2e]">Frequently Asked Questions</span>
          </nav>
        </div>
      </div>

      {/* Page H1 for SEO */}
      <h1 className="sr-only">Frequently Asked Questions – ApniPDF</h1>

      {/* Main FAQ Accordion Section */}
      <FaqSection />
    </main>
  );
}
