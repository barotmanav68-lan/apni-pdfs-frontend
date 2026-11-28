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

export type PdfCategory =
  | "all"
  | "organize"
  | "convert-to"
  | "convert-from"
  | "optimize"
  | "edit"
  | "security";

export interface PdfToolItem {
  id: string;
  title: string;
  description: string;
  href: string;
  category: "organize" | "convert-to" | "convert-from" | "optimize" | "edit" | "security";
  categoryLabel: string;
  badge?: string;
}

export const PDF_TOOLS: PdfToolItem[] = [
  {
    id: "edit-pdf",
    title: "Edit PDF",
    description: "Add customized text, signatures, shapes, sticky notes, and drawings to your PDF.",
    href: "/edit-pdf",
    category: "edit",
    categoryLabel: "Edit & Annotate",
    badge: "New",
  },
  {
    id: "merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDF files into a single unified document in your preferred order.",
    href: "/merge-pdf",
    category: "organize",
    categoryLabel: "Organize PDF",
    badge: "Popular",
  },
  {
    id: "split-pdf",
    title: "Split PDF",
    description: "Separate specific pages or split entire PDF sets into independent individual files.",
    href: "/split-pdf",
    category: "organize",
    categoryLabel: "Organize PDF",
    badge: "Popular",
  },
  /*
  // Organize
  {
    id: "remove-pages",
    title: "Remove Pages",
    description: "Select and delete unnecessary pages from your PDF file effortlessly.",
    href: "/remove-pages",
    category: "organize",
    categoryLabel: "Organize PDF",
  },
  {
    id: "extract-pages",
    title: "Extract Pages",
    description: "Extract specific single or multiple pages and save them as brand-new PDFs.",
    href: "/extract-pages",
    category: "organize",
    categoryLabel: "Organize PDF",
  },
  {
    id: "organize-pdf",
    title: "Organize PDF",
    description: "Rearrange, rotate, delete, and sort all pages inside your document with live thumbnails.",
    href: "/organize-pdf",
    category: "organize",
    categoryLabel: "Organize PDF",
  },
  {
    id: "rotate-pdf",
    title: "Rotate PDF",
    description: "Rotate your PDF pages clockwise or counterclockwise to correct orientation.",
    href: "/rotate-pdf",
    category: "organize",
    categoryLabel: "Organize PDF",
  },
  {
    id: "scan-pdf",
    title: "Scan to PDF",
    description: "Capture physical paper documents via camera or scanner directly into searchable PDF.",
    href: "/scan-pdf",
    category: "organize",
    categoryLabel: "Organize PDF",
  },

  // Optimize
  {
    id: "compress-pdf",
    title: "Compress PDF",
    description: "Reduce the file size of your PDF while retaining maximal visual clarity and sharpness.",
    href: "/compress-pdf",
    category: "optimize",
    categoryLabel: "Optimize PDF",
    badge: "Essential",
  },
  {
    id: "repair-pdf",
    title: "Repair PDF",
    description: "Analyze, recover, and salvage data from corrupted, broken, or unreadable PDF files.",
    href: "/repair-pdf",
    category: "optimize",
    categoryLabel: "Optimize PDF",
  },
  {
    id: "ocr-pdf",
    title: "OCR PDF",
    description: "Convert scanned paper documents and bitmap images into selectable, searchable text.",
    href: "/ocr-pdf",
    category: "optimize",
    categoryLabel: "Optimize PDF",
    badge: "AI Powered",
  },

  // Convert to PDF
  {
    id: "word-to-pdf",
    title: "Word to PDF",
    description: "Convert Microsoft Word documents (DOC and DOCX) to professional PDF format.",
    href: "/word-to-pdf",
    category: "convert-to",
    categoryLabel: "Convert to PDF",
    badge: "Hot",
  },
  {
    id: "excel-to-pdf",
    title: "Excel to PDF",
    description: "Turn XLSX and XLS spreadsheets into easily readable and printable PDF files.",
    href: "/excel-to-pdf",
    category: "convert-to",
    categoryLabel: "Convert to PDF",
  },
  {
    id: "powerpoint-to-pdf",
    title: "PowerPoint to PDF",
    description: "Convert PowerPoint slides (PPT, PPTX) into clean, distributable PDF presentations.",
    href: "/powerpoint-to-pdf",
    category: "convert-to",
    categoryLabel: "Convert to PDF",
  },
  {
    id: "jpg-to-pdf",
    title: "JPG to PDF",
    description: "Transform image files (JPG, PNG, WebP) into an organized, high-resolution PDF document.",
    href: "/jpg-to-pdf",
    category: "convert-to",
    categoryLabel: "Convert to PDF",
  },
  {
    id: "html-to-pdf",
    title: "HTML to PDF",
    description: "Render HTML web pages and raw website URLs directly into clean, formatted PDFs.",
    href: "/html-to-pdf",
    category: "convert-to",
    categoryLabel: "Convert to PDF",
  },

  // Convert from PDF
  {
    id: "pdf-to-word",
    title: "PDF to Word",
    description: "Accurately convert PDF files into editable DOCX format with formatting preserved.",
    href: "/pdf-to-word",
    category: "convert-from",
    categoryLabel: "Convert from PDF",
    badge: "Hot",
  },
  {
    id: "pdf-to-excel",
    title: "PDF to Excel",
    description: "Extract numerical tables and rows from PDF documents directly into Excel XLSX.",
    href: "/pdf-to-excel",
    category: "convert-from",
    categoryLabel: "Convert from PDF",
  },
  {
    id: "pdf-to-powerpoint",
    title: "PDF to PowerPoint",
    description: "Turn PDF slides back into fully editable PowerPoint PPTX presentations.",
    href: "/pdf-to-powerpoint",
    category: "convert-from",
    categoryLabel: "Convert from PDF",
  },
  {
    id: "pdf-to-jpg",
    title: "PDF to JPG",
    description: "Extract all embedded images or convert every individual PDF page into a high-res JPG.",
    href: "/pdf-to-jpg",
    category: "convert-from",
    categoryLabel: "Convert from PDF",
  },
  {
    id: "pdf-to-pdfa",
    title: "PDF to PDF/A",
    description: "Convert standard PDF documents into ISO-standardized PDF/A for long-term archiving.",
    href: "/pdf-to-pdfa",
    category: "convert-from",
    categoryLabel: "Convert from PDF",
  },
  {
    id: "pdf-to-txt",
    title: "PDF to Text",
    description: "Strip and extract plain unformatted text from your PDF files with high precision.",
    href: "/pdf-to-txt",
    category: "convert-from",
    categoryLabel: "Convert from PDF",
  },

  // Edit & Annotate
  {
    id: "page-numbers",
    title: "Add Page Numbers",
    description: "Insert numbered page footers or headers with custom font, position, and format.",
    href: "/page-numbers",
    category: "edit",
    categoryLabel: "Edit & Annotate",
  },
  {
    id: "watermark",
    title: "Add Watermark",
    description: "Stamp copyright text, status seals, or branded logos across your PDF pages.",
    href: "/watermark",
    category: "edit",
    categoryLabel: "Edit & Annotate",
  },
  {
    id: "crop-pdf",
    title: "Crop PDF",
    description: "Trim margin whitespace or crop specific regions from all or selected pages.",
    href: "/crop-pdf",
    category: "edit",
    categoryLabel: "Edit & Annotate",
  },

  // Security & Signatures
  {
    id: "protect-pdf",
    title: "Protect PDF",
    description: "Encrypt your PDF document with a robust password and block unauthorized access.",
    href: "/protect-pdf",
    category: "security",
    categoryLabel: "Security & Signatures",
    badge: "Secure",
  },
  {
    id: "unlock-pdf",
    title: "Unlock PDF",
    description: "Remove security passwords and restrictions from your PDFs for full access.",
    href: "/unlock-pdf",
    category: "security",
    categoryLabel: "Security & Signatures",
  },
  {
    id: "sign-pdf",
    title: "Sign PDF",
    description: "Sign digital documents yourself or request cryptographic e-signatures from others.",
    href: "/sign-pdf",
    category: "security",
    categoryLabel: "Security & Signatures",
    badge: "Popular",
  },
  */
];

const CATEGORY_TABS = [
  { id: "all", label: "All PDF Tools", count: PDF_TOOLS.length },
  {
    id: "organize",
    label: "Organize",
    count: PDF_TOOLS.filter((t) => t.category === "organize").length,
  },
  {
    id: "edit",
    label: "Edit & Annotate",
    count: PDF_TOOLS.filter((t) => t.category === "edit").length,
  },
  /*
  {
    id: "convert-to",
    label: "Convert to PDF",
    count: PDF_TOOLS.filter((t) => t.category === "convert-to").length,
  },
  {
    id: "convert-from",
    label: "Convert from PDF",
    count: PDF_TOOLS.filter((t) => t.category === "convert-from").length,
  },
  {
    id: "optimize",
    label: "Optimize",
    count: PDF_TOOLS.filter((t) => t.category === "optimize").length,
  },
  {
    id: "security",
    label: "Security & Sign",
    count: PDF_TOOLS.filter((t) => t.category === "security").length,
  },
  */
];

const PDF_TOOLS_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "PDF Tools", path: "/pdf-tools" },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `PDF Tools Suite - ${SITE_NAME}`,
    description: "Every tool you need to work with PDFs in one place 100% free with Zero-Storage Guarantee.",
    url: `${SITE_URL}/pdf-tools`,
    hasPart: PDF_TOOLS.map((tool) => ({
      "@type": "WebApplication",
      name: tool.title,
      description: tool.description,
      url: `${SITE_URL}${tool.href}`,
      applicationCategory: "UtilityApplication",
      operatingSystem: "All (Web Browser)",
    })),
  },
];

export default function PdfToolsPage() {
  const [activeCategory, setActiveCategory] = useState<PdfCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = PDF_TOOLS.filter((tool) => {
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
      <JsonLd schema={PDF_TOOLS_JSON_LD} />
      {/* Breadcrumb Navigation */}
      <div className="border-b border-gray-100 bg-[#fbf5f3]/40 py-3.5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <Link href="/" className="hover:text-[#6e3c2e] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#6e3c2e] font-bold">PDF Tools</span>
          </nav>
        </div>
      </div>

      {/* Page Hero Header */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-5 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>All-in-One PDF Suite</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Every tool you need to work with{" "}
          <span className="text-[#6e3c2e] underline decoration-[#2e8016]/40 underline-offset-4">
            PDFs
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Merge, split, compress, convert, edit, and secure your PDF documents in seconds. 100% free, private, and easy to use.
        </p>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#2e8016]" />
            <span>256-bit TLS Encryption</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#2e8016]" />
            <span>Instant Browser Processing</span>
          </div>
        </div>
      </section>

      {/* Quick Upload Dropzone */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-14 max-w-5xl">
        <FileDropzone
          colorScheme="pdf"
          accept=".pdf"
          multiple={true}
          buttonText="CHOOSE PDF FILES"
          dropText="or drop your PDF files here to begin"
          actionButtonText="Process PDF"
        />
      </section>

      {/* Filter and Search Bar Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-8 max-w-6xl">
        <ToolFilterBar
          tabs={CATEGORY_TABS.map((t) => ({ id: t.id, label: t.label, count: t.count }))}
          activeTab={activeCategory}
          onTabChange={(id) => setActiveCategory(id as PdfCategory)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search PDF tools (e.g., merge, compress)..."
          format="pdf"
          totalResults={filteredTools.length}
        />
      </section>

      {/* PDF Tool Cards Grid */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.id}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                format="pdf"
                badge={tool.badge}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 p-8 max-w-lg mx-auto shadow-2xs">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-gray-800">No PDF tools found</h3>
            <p className="text-xs text-gray-500 mt-1">
              Try searching with a different term like &quot;word&quot;, &quot;merge&quot;, or &quot;sign&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("all");
              }}
              className="mt-4 px-4 py-2 rounded-full text-xs font-bold text-[#6e3c2e] bg-[#fbf5f3] hover:bg-[#eddcd8] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

