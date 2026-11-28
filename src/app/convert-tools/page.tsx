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
  Search,
  Sparkles,
  ShieldCheck,
  Zap,
  Lock,
} from "lucide-react";

export type ConvertCategory =
  | "all"
  | "to-pdf"
  | "from-pdf"
  | "documents"
  | "spreadsheets"
  | "images";

export interface ConvertToolItem {
  id: string;
  title: string;
  description: string;
  href: string;
  category: "to-pdf" | "from-pdf" | "documents" | "spreadsheets" | "images";
  categoryLabel: string;
  badge?: string;
}

export const CONVERT_TOOLS: ConvertToolItem[] = [
  // To PDF
  {
    id: "word-to-pdf",
    title: "Word to PDF",
    description: "Convert DOC and DOCX files to formatted PDF with perfect fonts and formatting intact.",
    href: "/word-to-pdf",
    category: "to-pdf",
    categoryLabel: "To PDF",
    badge: "Popular",
  },
  {
    id: "excel-to-pdf",
    title: "Excel to PDF",
    description: "Transform XLS and XLSX workbooks into clean, printable PDF documents with tables aligned.",
    href: "/excel-to-pdf",
    category: "to-pdf",
    categoryLabel: "To PDF",
  },
  {
    id: "powerpoint-to-pdf",
    title: "PowerPoint to PDF",
    description: "Convert PPT and PPTX slide presentations into viewable, easy-to-share PDF documents.",
    href: "/powerpoint-to-pdf",
    category: "to-pdf",
    categoryLabel: "To PDF",
    badge: "New",
  },
  {
    id: "jpg-to-pdf",
    title: "JPG to PDF",
    description: "Convert JPG and JPEG pictures into single or multi-page PDF documents effortlessly.",
    href: "/jpg-to-pdf",
    category: "to-pdf",
    categoryLabel: "To PDF",
    badge: "Hot",
  },
  {
    id: "png-to-pdf",
    title: "PNG to PDF",
    description: "Turn transparent PNG graphics and screenshots into crisp, high-resolution PDF pages.",
    href: "/jpg-to-pdf",
    category: "to-pdf",
    categoryLabel: "To PDF",
  },
  {
    id: "html-to-pdf",
    title: "HTML to PDF",
    description: "Convert web pages, HTML code, or live URLs directly into clean, standardized PDF files.",
    href: "/html-to-pdf",
    category: "to-pdf",
    categoryLabel: "To PDF",
  },
  {
    id: "txt-to-pdf",
    title: "TXT to PDF",
    description: "Convert plain text documents and notes into clean, printable formatted PDF files.",
    href: "/txt-to-pdf",
    category: "to-pdf",
    categoryLabel: "To PDF",
  },

  // From PDF
  {
    id: "pdf-to-word",
    title: "PDF to Word",
    description: "Convert PDF documents to editable Microsoft Word (DOCX) files with 100% accurate layout.",
    href: "/pdf-to-word",
    category: "from-pdf",
    categoryLabel: "From PDF",
    badge: "Most Used",
  },
  {
    id: "pdf-to-excel",
    title: "PDF to Excel",
    description: "Extract numerical tables and spreadsheets from PDF documents directly into editable XLSX.",
    href: "/pdf-to-excel",
    category: "from-pdf",
    categoryLabel: "From PDF",
    badge: "Hot",
  },
  {
    id: "pdf-to-powerpoint",
    title: "PDF to PowerPoint",
    description: "Convert PDF pages into editable PowerPoint PPTX slides for seamless presenting.",
    href: "/pdf-to-powerpoint",
    category: "from-pdf",
    categoryLabel: "From PDF",
  },
  {
    id: "pdf-to-jpg",
    title: "PDF to JPG",
    description: "Extract all images from your PDF or convert each PDF page into a high-quality JPG image.",
    href: "/pdf-to-jpg",
    category: "from-pdf",
    categoryLabel: "From PDF",
  },
  {
    id: "pdf-to-png",
    title: "PDF to PNG",
    description: "Turn pages or illustrations from PDF into high-resolution, lossless PNG images.",
    href: "/pdf-to-jpg",
    category: "from-pdf",
    categoryLabel: "From PDF",
  },
  {
    id: "pdf-to-txt",
    title: "PDF to TXT",
    description: "Extract raw, readable plain text from PDF files quickly for easy copy-pasting.",
    href: "/pdf-to-txt",
    category: "from-pdf",
    categoryLabel: "From PDF",
  },

  // Documents
  {
    id: "word-to-txt",
    title: "Word to TXT",
    description: "Strip formatting and extract plain text from DOC and DOCX documents in seconds.",
    href: "/word-to-txt",
    category: "documents",
    categoryLabel: "Documents",
  },
  {
    id: "word-to-html",
    title: "Word to HTML",
    description: "Convert formatted Word documents into clean, semantic HTML code for blogs and websites.",
    href: "/word-to-html",
    category: "documents",
    categoryLabel: "Documents",
  },
  {
    id: "txt-to-word",
    title: "TXT to Word",
    description: "Import plain text into styled Microsoft Word documents with paragraph structure.",
    href: "/txt-to-word",
    category: "documents",
    categoryLabel: "Documents",
  },

  // Spreadsheets
  {
    id: "excel-to-csv",
    title: "Excel to CSV",
    description: "Export spreadsheet workbooks into comma-separated values (CSV) for software ingestion.",
    href: "/excel-to-csv",
    category: "spreadsheets",
    categoryLabel: "Spreadsheets",
  },
  {
    id: "csv-to-excel",
    title: "CSV to Excel",
    description: "Convert CSV raw data into formatted, styled Excel XLSX sheets with auto-detected columns.",
    href: "/csv-to-excel",
    category: "spreadsheets",
    categoryLabel: "Spreadsheets",
  },
  {
    id: "excel-to-json",
    title: "Excel to JSON",
    description: "Convert spreadsheet tabular data directly into developer-friendly JSON format.",
    href: "/excel-to-json",
    category: "spreadsheets",
    categoryLabel: "Spreadsheets",
    badge: "Developer",
  },

  // Images
  {
    id: "jpg-to-png",
    title: "JPG to PNG",
    description: "Convert JPG photos into lossless PNG format with transparent layer support.",
    href: "/jpg-to-png",
    category: "images",
    categoryLabel: "Images",
  },
  {
    id: "png-to-jpg",
    title: "PNG to JPG",
    description: "Convert heavy PNG graphics into compressed, lightweight JPG images for faster sharing.",
    href: "/png-to-jpg",
    category: "images",
    categoryLabel: "Images",
  },
  {
    id: "image-to-webp",
    title: "Image to WebP",
    description: "Convert JPG or PNG into modern WebP format for optimal website loading speed.",
    href: "/image-to-webp",
    category: "images",
    categoryLabel: "Images",
    badge: "Speed",
  },
  {
    id: "webp-to-jpg",
    title: "WebP to JPG",
    description: "Convert WebP images downloaded from websites back into universal JPG files.",
    href: "/webp-to-jpg",
    category: "images",
    categoryLabel: "Images",
  },
  {
    id: "image-to-svg",
    title: "Image to SVG",
    description: "Convert raster logos and icons into infinitely scalable SVG vector graphics.",
    href: "/image-to-svg",
    category: "images",
    categoryLabel: "Images",
    badge: "Vector",
  },
];

const CATEGORY_TABS: { key: ConvertCategory; label: string; count: number }[] = [
  { key: "all", label: "All Converters", count: CONVERT_TOOLS.length },
  {
    key: "to-pdf",
    label: "To PDF",
    count: CONVERT_TOOLS.filter((t) => t.category === "to-pdf").length,
  },
  {
    key: "from-pdf",
    label: "From PDF",
    count: CONVERT_TOOLS.filter((t) => t.category === "from-pdf").length,
  },
  {
    key: "documents",
    label: "Documents",
    count: CONVERT_TOOLS.filter((t) => t.category === "documents").length,
  },
  {
    key: "spreadsheets",
    label: "Spreadsheets",
    count: CONVERT_TOOLS.filter((t) => t.category === "spreadsheets").length,
  },
  {
    key: "images",
    label: "Images",
    count: CONVERT_TOOLS.filter((t) => t.category === "images").length,
  },
];

const CONVERT_TOOLS_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Conversion Tools", path: "/convert-tools" },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `File Conversion Tools Suite - ${SITE_NAME}`,
    description: "Every tool you need to convert documents, spreadsheets, slides, and images online 100% free with Zero-Storage Guarantee.",
    url: `${SITE_URL}/convert-tools`,
    hasPart: CONVERT_TOOLS.map((tool) => ({
      "@type": "WebApplication",
      name: tool.title,
      description: tool.description,
      url: `${SITE_URL}${tool.href}`,
      applicationCategory: "UtilityApplication",
      operatingSystem: "All (Web Browser)",
    })),
  },
];

export default function ConvertToolsPage() {
  const [activeTab, setActiveTab] = useState<ConvertCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = CONVERT_TOOLS.filter((tool) => {
    const matchesTab = activeTab === "all" || tool.category === activeTab;
    const matchesSearch =
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={CONVERT_TOOLS_JSON_LD} />
      {/* BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link href="/" className="hover:text-indigo-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-indigo-600 font-bold">Conversion Tools</span>
          </nav>
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100 mb-5 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Universal File Converter Suite</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
          All File <span className="text-indigo-600 underline decoration-indigo-300 underline-offset-4">Conversion</span> Tools
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Convert documents, spreadsheets, slides, photos, and web files with 100% precision.
          Fast, secure, batch-ready, and completely free.
        </p>

        {/* Quick Stats Banner */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-indigo-600" />
            <span>Instant Cloud Engine</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#2e8016]" />
            <span>Zero-Storage Policy</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>256-Bit SSL Encrypted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>Zero Account Limits</span>
          </div>
        </div>
      </section>

      {/* Quick Upload Dropzone - Exact same width and height as other pages */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-14 max-w-5xl">
        <FileDropzone
          colorScheme="yellow"
          buttonText="CHOOSE ANY FILE"
          dropText="or drop files here"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.svg,.txt,.csv,.json,.html"
        />
      </section>

      {/* TOOLS BROWSER SECTION */}
      <section className="py-12 flex-1">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* SEARCH & FILTERS BAR */}
          <ToolFilterBar
            tabs={CATEGORY_TABS.map((t) => ({ id: t.key, label: t.label, count: t.count }))}
            activeTab={activeTab}
            onTabChange={(id) => setActiveTab(id as ConvertCategory)}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search converter..."
            format="convert"
            totalResults={filteredTools.length}
            activeTitle={activeTab === "all" ? "All Conversion Tools" : CATEGORY_TABS.find((t) => t.key === activeTab)?.label}
            className="mb-8"
          />

          {/* TOOLS GRID */}
          {filteredTools.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filteredTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  title={tool.title}
                  description={tool.description}
                  href={tool.href}
                  format="convert"
                  badge={tool.badge}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center max-w-md mx-auto my-8">
              <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-1">No converters found</h3>
              <p className="text-xs text-gray-500 mb-4">
                We couldn&apos;t find any tool matching &ldquo;{searchQuery}&rdquo;. Try another keyword or browse all converters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveTab("all");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                Reset Search Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* WHY CHOOSE APNIPDFS CONVERTERS */}
      <section className="bg-white border-t border-gray-200 py-14">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3">
              Fast, Precise & Lossless Conversions
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              ApniPDFs handles complex documents, preserving column alignments, table headers, typography, and vectors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="p-6 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-white hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">High-Fidelity Rendering</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Our rendering engine guarantees that every font, table row, margins, and embedded image stays exactly where it belongs.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-white hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-lg bg-[#2e8016]/10 text-[#2e8016] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Private & Confidential</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Files are processed through encrypted TLS tunnels and immediately discarded with zero server retention.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-white hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Multi-Format Batch Support</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Select and process multiple files at once. Save hours converting entire folders of documents, spreadsheets, and pictures.
              </p>
            </div>
          </div>

          {/* Quick links banner */}
          <div className="mt-12 p-6 rounded-xl bg-gradient-to-r from-indigo-50 to-white border border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Looking for dedicated format suites?</h3>
              <p className="text-xs text-gray-600 mt-0.5">Explore our specialized tool hubs for PDF, Word, Excel, and Images.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/pdf-tools"
                className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-bold text-[#6e3c2e] hover:bg-[#6e3c2e]/5 transition-colors"
              >
                PDF Tools →
              </Link>
              <Link
                href="/word-tools"
                className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-bold text-blue-600 hover:bg-blue-50 transition-colors"
              >
                Word Tools →
              </Link>
              <Link
                href="/excel-tools"
                className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-bold text-emerald-600 hover:bg-emerald-50 transition-colors"
              >
                Excel Tools →
              </Link>
              <Link
                href="/image-tools"
                className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-bold text-amber-600 hover:bg-amber-50 transition-colors"
              >
                Image Tools →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
