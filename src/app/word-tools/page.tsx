"use client";

import React, { useState } from "react";
import Link from "next/link";
import ToolCard from "@/components/common/ToolCard";
import FileDropzone from "@/components/common/FileDropzone";
import ToolFilterBar from "@/components/common/ToolFilterBar";
import { JsonLd, buildBreadcrumbSchema } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL } from "@/lib/metadata";
import {
  FileText,
  Sparkles,
  ShieldCheck,
  Zap,
  Lock,
} from "lucide-react";

export type WordCategory = "all" | "convert-from" | "convert-to" | "utilities";

export interface WordToolItem {
  id: string;
  title: string;
  description: string;
  href: string;
  category: "convert-from" | "convert-to" | "utilities";
  categoryLabel: string;
  badge?: string;
}

export const WORD_TOOLS: WordToolItem[] = [
  {
    id: "edit-word",
    title: "Edit Word",
    description: "Edit DOC and DOCX files directly online without Microsoft Office. Adjust formatting, add text, and export.",
    href: "/edit-word",
    category: "utilities",
    categoryLabel: "Word Utilities",
    badge: "New",
  },
  {
    id: "merge-word",
    title: "Merge Word",
    description: "Combine multiple Word documents into one single comprehensive DOCX file.",
    href: "/merge-word",
    category: "utilities",
    categoryLabel: "Word Utilities",
    badge: "Popular",
  },
  {
    id: "split-word",
    title: "Split Word",
    description: "Separate pages or sections from your Word document into individual files.",
    href: "/split-word",
    category: "utilities",
    categoryLabel: "Word Utilities",
  },
  /*
  // Convert From Word
  {
    id: "word-to-pdf",
    title: "Word to PDF",
    description: "Convert DOC and DOCX documents to standard PDF format with perfect layout preservation.",
    href: "/word-to-pdf",
    category: "convert-from",
    categoryLabel: "Convert from Word",
    badge: "Popular",
  },
  {
    id: "word-to-jpg",
    title: "Word to JPG",
    description: "Convert each page of your Word file into high-resolution JPG or PNG image files.",
    href: "/word-to-jpg",
    category: "convert-from",
    categoryLabel: "Convert from Word",
  },
  {
    id: "word-to-txt",
    title: "Word to Text",
    description: "Extract clean, unformatted plain text from any DOCX or DOC file instantly.",
    href: "/word-to-txt",
    category: "convert-from",
    categoryLabel: "Convert from Word",
  },
  {
    id: "word-to-html",
    title: "Word to HTML",
    description: "Transform your Word document into clean web-ready HTML code and markup.",
    href: "/word-to-html",
    category: "convert-from",
    categoryLabel: "Convert from Word",
  },

  // Convert To Word
  {
    id: "pdf-to-word",
    title: "PDF to Word",
    description: "Convert PDF documents back into fully editable Microsoft Word DOCX files with tables and fonts intact.",
    href: "/pdf-to-word",
    category: "convert-to",
    categoryLabel: "Convert to Word",
    badge: "Hot",
  },
  {
    id: "jpg-to-word",
    title: "JPG to Word",
    description: "Use intelligent OCR to extract printed text from photos and scans directly into Word DOCX.",
    href: "/jpg-to-word",
    category: "convert-to",
    categoryLabel: "Convert to Word",
    badge: "AI Powered",
  },
  {
    id: "txt-to-word",
    title: "Text to Word",
    description: "Convert plain text files (TXT) into structured Microsoft Word formatted documents.",
    href: "/txt-to-word",
    category: "convert-to",
    categoryLabel: "Convert to Word",
  },

  // Other Word Utilities
  {
    id: "compress-word",
    title: "Compress Word",
    description: "Reduce DOCX file sizes dramatically while maintaining high image resolution and formatting.",
    href: "/compress-word",
    category: "utilities",
    categoryLabel: "Word Utilities",
    badge: "Essential",
  },
  {
    id: "protect-word",
    title: "Protect Word",
    description: "Add password encryption to restrict viewing or editing of sensitive Word documents.",
    href: "/protect-word",
    category: "utilities",
    categoryLabel: "Word Utilities",
    badge: "Secure",
  },
  */
];

const CATEGORY_TABS = [
  { id: "all", label: "All Word Tools", count: WORD_TOOLS.length },
  /*
  {
    id: "convert-from",
    label: "Convert from Word",
    count: WORD_TOOLS.filter((t) => t.category === "convert-from").length,
  },
  {
    id: "convert-to",
    label: "Convert to Word",
    count: WORD_TOOLS.filter((t) => t.category === "convert-to").length,
  },
  {
    id: "utilities",
    label: "Utilities",
    count: WORD_TOOLS.filter((t) => t.category === "utilities").length,
  },
  */
];

const WORD_TOOLS_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Word Tools", path: "/word-tools" },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Word Tools Suite - ${SITE_NAME}`,
    description: "Every tool you need to edit, merge, and split Word DOC and DOCX files 100% free with Zero-Storage Guarantee.",
    url: `${SITE_URL}/word-tools`,
    hasPart: WORD_TOOLS.map((tool) => ({
      "@type": "WebApplication",
      name: tool.title,
      description: tool.description,
      url: `${SITE_URL}${tool.href}`,
      applicationCategory: "OfficeApplication",
      operatingSystem: "All (Web Browser)",
    })),
  },
];

export default function WordToolsPage() {
  const [activeCategory, setActiveCategory] = useState<WordCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = WORD_TOOLS.filter((tool) => {
    const matchesCategory =
      activeCategory === "all" || tool.category === activeCategory;
    const matchesSearch =
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="flex-1 bg-gray-50/50 min-h-screen pb-20">
      <JsonLd schema={WORD_TOOLS_JSON_LD} />
      {/* Breadcrumb Navigation */}
      <div className="border-b border-gray-100 bg-blue-50/30 py-3.5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <Link href="/" className="hover:text-blue-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-blue-600 font-bold">Word Tools</span>
          </nav>
        </div>
      </div>

      {/* Page Hero Header */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100 mb-5 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Complete Word (DOC/DOCX) Suite</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Every tool you need to work with{" "}
          <span className="text-blue-600 underline decoration-blue-300 underline-offset-4">
            Word
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Convert Word to PDF, extract text, compress DOCX files, merge documents, and perform AI OCR. 100% free with bank-grade privacy.
        </p>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#2e8016]" />
            <span>256-bit TLS Encryption</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-blue-600" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#2e8016]" />
            <span>Fast Automated Conversion</span>
          </div>
        </div>
      </section>

      {/* Quick Upload Dropzone */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-14 max-w-5xl">
        <FileDropzone
          colorScheme="word"
          accept=".doc,.docx,.rtf,.txt"
          multiple={true}
          buttonText="CHOOSE WORD FILES"
          dropText="or drop your DOC / DOCX files here to begin"
          actionButtonText="Process Word File"
        />
      </section>

      {/* Filter and Search Bar Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-8 max-w-6xl">
        <ToolFilterBar
          tabs={CATEGORY_TABS.map((t) => ({ id: t.id, label: t.label, count: t.count }))}
          activeTab={activeCategory}
          onTabChange={(id) => setActiveCategory(id as WordCategory)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search Word tools (e.g., pdf, compress)..."
          format="word"
          totalResults={filteredTools.length}
        />
      </section>

      {/* Word Tool Cards Grid */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.id}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                format="word"
                badge={tool.badge}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 p-8 max-w-lg mx-auto shadow-2xs">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-gray-800">No Word tools found</h3>
            <p className="text-xs text-gray-500 mt-1">
              Try searching with another term like &quot;pdf&quot; or &quot;compress&quot;.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

