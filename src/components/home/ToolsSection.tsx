"use client";

import { useState, useMemo } from "react";
import ToolCard, { ToolFormat } from "@/components/common/ToolCard";
import ToolFilterBar from "@/components/common/ToolFilterBar";

export interface ToolItemData {
  title: string;
  description: string;
  href: string;
  format: ToolFormat;
  badge?: string;
}

export const TOOLS_DATA: ToolItemData[] = [
  // ==========================================
  // ACTIVE PDF TOOLS
  // ==========================================
  {
    title: "Edit PDF",
    description: "Add annotations, highlights, text, shapes, and sign PDF pages directly in your browser.",
    href: "/edit-pdf",
    format: "pdf",
    badge: "New",
  },
  {
    title: "Merge PDF",
    description: "Combine multiple PDF documents into one single PDF in the order you want.",
    href: "/merge-pdf",
    format: "pdf",
    badge: "Popular",
  },
  {
    title: "Split PDF",
    description: "Separate one page or an entire set of pages for easy conversion into independent PDF files.",
    href: "/split-pdf",
    format: "pdf",
  },
  /*
  {
    title: "Compress PDF",
    description: "Get your PDF document smaller while maintaining the highest possible quality.",
    href: "/compress-pdf",
    format: "pdf",
    badge: "Essential",
  },
  {
    title: "PDF to Word",
    description: "Easily convert your PDF files into editable DOCX and DOC documents.",
    href: "/pdf-to-word",
    format: "pdf",
    badge: "Hot",
  },
  {
    title: "PDF to Excel",
    description: "Pull spreadsheet data straight from PDF documents into Excel spreadsheets in seconds.",
    href: "/pdf-to-excel",
    format: "pdf",
  },
  {
    title: "PDF to JPG",
    description: "Extract high quality images or convert every PDF page into a crisp JPG picture.",
    href: "/pdf-to-jpg",
    format: "pdf",
  },
  {
    title: "Word to PDF",
    description: "Make DOC and DOCX files easy to read by converting them to PDF format.",
    href: "/word-to-pdf",
    format: "pdf",
  },
  {
    title: "Excel to PDF",
    description: "Convert your spreadsheets to PDF so they can be viewed on any device without Excel.",
    href: "/excel-to-pdf",
    format: "pdf",
  },
  {
    title: "JPG to PDF",
    description: "Convert JPG, PNG, or GIF images into a PDF document in seconds.",
    href: "/jpg-to-pdf",
    format: "pdf",
  },
  {
    title: "Protect PDF",
    description: "Secure your confidential PDF files by encrypting them with a custom password.",
    href: "/protect-pdf",
    format: "pdf",
  },
  {
    title: "Unlock PDF",
    description: "Remove security passwords and permissions from your unlocked PDF files.",
    href: "/unlock-pdf",
    format: "pdf",
  },
  */

  // ==========================================
  // WORD TOOLS (Edit, Merge, Split active - others commented)
  // ==========================================
  {
    title: "Edit Word",
    description: "Extract & edit text directly online with full rich formatting and instant export.",
    href: "/edit-word",
    format: "word",
    badge: "New",
  },
  {
    title: "Merge Word",
    description: "Combine multiple DOCX and Word files into one unified document.",
    href: "/merge-word",
    format: "word",
  },
  {
    title: "Split Word",
    description: "Separate sections or pages of your Word documents into independent files.",
    href: "/split-word",
    format: "word",
  },
  /*
  {
    title: "Word to PDF",
    description: "Make DOC and DOCX files easy to read by converting them to PDF format.",
    href: "/word-to-pdf",
    format: "word",
  },
  {
    title: "Word to JPG",
    description: "Convert your Word document pages into high resolution JPG or PNG images.",
    href: "/word-to-jpg",
    format: "word",
  },
  {
    title: "Compress Word",
    description: "Reduce DOCX file sizes while preserving pictures and formatting.",
    href: "/compress-word",
    format: "word",
  },
  */

  // ==========================================
  // EXCEL TOOLS (Edit, Merge, Split active - others commented)
  // ==========================================
  {
    title: "Edit Spreadsheet",
    description: "View & edit spreadsheet tables, data cells, formulas, and tabular reports online.",
    href: "/excel",
    format: "excel",
    badge: "New",
  },
  {
    title: "Merge Sheets",
    description: "Combine multiple Excel workbooks and spreadsheets into a single master sheet.",
    href: "/merge-excel",
    format: "excel",
  },
  {
    title: "Split Sheets",
    description: "Separate Excel sheets or tables into individual workbook files.",
    href: "/split-excel",
    format: "excel",
  },
  /*
  {
    title: "Excel to PDF",
    description: "Convert your spreadsheets to PDF so they can be viewed on any device without Excel.",
    href: "/excel-to-pdf",
    format: "excel",
  },
  {
    title: "PDF to Excel",
    description: "Pull spreadsheet data straight from PDF documents into Excel spreadsheets in seconds.",
    href: "/pdf-to-excel",
    format: "excel",
  },
  {
    title: "Excel to CSV",
    description: "Quickly export Excel sheets to clean CSV tabular format.",
    href: "/excel-to-csv",
    format: "excel",
  },
  */

  // ==========================================
  // IMAGE TOOLS (Edit, Merge, Split active - others commented)
  // ==========================================
  {
    title: "Edit Image",
    description: "Apply filters, crop, rotate, resize, and fine-tune your photos and graphics.",
    href: "/image",
    format: "image",
    badge: "New",
  },
  {
    title: "Merge Images",
    description: "Combine multiple JPG or PNG images horizontally or vertically into one picture.",
    href: "/merge-images",
    format: "image",
  },
  {
    title: "Split Image",
    description: "Divide pictures into halves, grid slices, or separate pieces with precision.",
    href: "/split-image",
    format: "image",
  },
  /*
  {
    title: "Compress Image",
    description: "Compress JPG, PNG, and WebP images with best quality and file size ratio.",
    href: "/compress-image",
    format: "image",
  },
  {
    title: "Remove Background",
    description: "Instantly detect and remove photo backgrounds with artificial intelligence.",
    href: "/remove-background",
    format: "image",
    badge: "AI",
  },
  {
    title: "Upscale Image",
    description: "Increase photo resolution up to 4x without losing sharpness and clarity.",
    href: "/upscale-image",
    format: "image",
    badge: "AI",
  },
  {
    title: "Image to PDF",
    description: "Convert JPG, PNG, or GIF images into a PDF document in seconds.",
    href: "/jpg-to-pdf",
    format: "image",
  },
  */

  // ==========================================
  // CONVERTERS (Commented out)
  // ==========================================
  /*
  {
    title: "Document Converter",
    description: "Convert between PDF, Word, PowerPoint, Text, and HTML formats effortlessly.",
    href: "/convert",
    format: "convert",
  },
  {
    title: "Image Converter",
    description: "Fast multi-format converter between JPG, PNG, WEBP, and SVG.",
    href: "/convert",
    format: "convert",
  },
  */
];

const CATEGORY_TABS = [
  { id: "all", label: "All Tools" },
  { id: "pdf", label: "PDF Tools" },
  { id: "word", label: "Word Tools" },
  { id: "excel", label: "Excel Tools" },
  { id: "image", label: "Image Tools" },
  // { id: "convert", label: "Converters" },
];

export default function ToolsSection() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredTools = useMemo(() => {
    return TOOLS_DATA.filter((tool) => {
      const matchesCategory = activeTab === "all" || tool.format === activeTab;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        tool.title.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeTab, searchQuery]);

  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      {/* Reusable Filter & Search Bar */}
      <ToolFilterBar
        tabs={CATEGORY_TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Search PDF tools (e.g. compress, merge, edit, docx)..."
        format="brand"
        totalResults={filteredTools.length}
        className="mb-8"
      />

      {/* Tools Grid */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredTools.map((tool) => (
            <ToolCard
              key={tool.title}
              title={tool.title}
              description={tool.description}
              href={tool.href}
              format={tool.format}
              badge={tool.badge}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 max-w-xl mx-auto shadow-2xs">
          <p className="text-gray-500 text-sm font-medium">No tools found matching &quot;{searchQuery}&quot;</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveTab("all");
            }}
            className="mt-4 px-4 py-2 bg-[#6e3c2e] text-white rounded-lg text-xs font-bold hover:bg-[#583025] transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}
    </section>
  );
}
