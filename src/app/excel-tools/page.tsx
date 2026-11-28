"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

export type ExcelCategory = "all" | "convert-from" | "convert-to" | "utilities";

export interface ExcelToolItem {
  id: string;
  title: string;
  description: string;
  href: string;
  category: "convert-from" | "convert-to" | "utilities";
  categoryLabel: string;
  badge?: string;
}

export const EXCEL_TOOLS: ExcelToolItem[] = [
  {
    id: "edit-excel",
    title: "Edit Spreadsheet",
    description: "View & edit spreadsheet tables, data cells, formulas, and tabular reports online.",
    href: "/excel",
    category: "utilities",
    categoryLabel: "Excel Utilities",
    badge: "New",
  },
  {
    id: "merge-excel",
    title: "Merge Sheets",
    description: "Combine multiple Excel workbooks and spreadsheets into one centralized spreadsheet file.",
    href: "/merge-excel",
    category: "utilities",
    categoryLabel: "Excel Utilities",
    badge: "Popular",
  },
  {
    id: "split-excel",
    title: "Split Sheets",
    description: "Separate Excel sheets or tabular sections into independent workbook files.",
    href: "/split-excel",
    category: "utilities",
    categoryLabel: "Excel Utilities",
  },
  /*
  // Convert From Excel
  {
    id: "excel-to-pdf",
    title: "Excel to PDF",
    description: "Convert XLS and XLSX workbooks into clean, printable PDF documents with tables aligned.",
    href: "/excel-to-pdf",
    category: "convert-from",
    categoryLabel: "Convert from Excel",
    badge: "Popular",
  },
  {
    id: "excel-to-csv",
    title: "Excel to CSV",
    description: "Export spreadsheet sheets to comma-separated values (CSV) for database imports.",
    href: "/excel-to-csv",
    category: "convert-from",
    categoryLabel: "Convert from Excel",
  },
  {
    id: "excel-to-json",
    title: "Excel to JSON",
    description: "Convert spreadsheet tabular data directly into developer-friendly JSON format.",
    href: "/excel-to-json",
    category: "convert-from",
    categoryLabel: "Convert from Excel",
    badge: "Developer",
  },
  {
    id: "excel-to-html",
    title: "Excel to HTML",
    description: "Turn spreadsheet rows into responsive, styled HTML table elements for the web.",
    href: "/excel-to-html",
    category: "convert-from",
    categoryLabel: "Convert from Excel",
  },

  // Convert To Excel
  {
    id: "pdf-to-excel",
    title: "PDF to Excel",
    description: "Extract numerical tables and spreadsheets from PDF documents directly into editable XLSX.",
    href: "/pdf-to-excel",
    category: "convert-to",
    categoryLabel: "Convert to Excel",
    badge: "Hot",
  },
  {
    id: "csv-to-excel",
    title: "CSV to Excel",
    description: "Convert CSV raw data files into fully formatted Microsoft Excel workbooks.",
    href: "/csv-to-excel",
    category: "convert-to",
    categoryLabel: "Convert to Excel",
  },
  {
    id: "jpg-to-excel",
    title: "JPG to Excel",
    description: "Use advanced optical character recognition to extract invoice and ledger photos to Excel.",
    href: "/jpg-to-excel",
    category: "convert-to",
    categoryLabel: "Convert to Excel",
    badge: "AI Powered",
  },

  // Other Excel Utilities
  {
    id: "compress-excel",
    title: "Compress Excel",
    description: "Reduce XLSX file size by optimizing sheet formulas, embedded images, and XML structures.",
    href: "/compress-excel",
    category: "utilities",
    categoryLabel: "Excel Utilities",
    badge: "Essential",
  },
  {
    id: "repair-excel",
    title: "Repair Excel",
    description: "Recover and restore corrupted, damaged, or unopenable XLSX and XLS workbooks.",
    href: "/repair-excel",
    category: "utilities",
    categoryLabel: "Excel Utilities",
  },
  */
];

const CATEGORY_TABS = [
  { id: "all", label: "All Excel Tools", count: EXCEL_TOOLS.length },
  /*
  {
    id: "convert-from",
    label: "Convert from Excel",
    count: EXCEL_TOOLS.filter((t) => t.category === "convert-from").length,
  },
  {
    id: "convert-to",
    label: "Convert to Excel",
    count: EXCEL_TOOLS.filter((t) => t.category === "convert-to").length,
  },
  {
    id: "utilities",
    label: "Excel Utilities",
    count: EXCEL_TOOLS.filter((t) => t.category === "utilities").length,
  },
  */
];

const EXCEL_TOOLS_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Excel Tools", path: "/excel-tools" },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Excel Tools Suite - ${SITE_NAME}`,
    description: "Every tool you need to merge, split, and edit Excel XLSX, XLS, and CSV spreadsheets online 100% free with Zero-Storage Guarantee.",
    url: `${SITE_URL}/excel-tools`,
    hasPart: EXCEL_TOOLS.map((tool) => ({
      "@type": "WebApplication",
      name: tool.title,
      description: tool.description,
      url: `${SITE_URL}${tool.href}`,
      applicationCategory: "OfficeApplication",
      operatingSystem: "All (Web Browser)",
    })),
  },
];

export default function ExcelToolsPage() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState<ExcelCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const handleFilesSelected = (files: File[]) => {
    if (files && files.length > 0) {
      if (typeof window !== "undefined") {
        (window as any).__PENDING_EXCEL_FILE__ = files[0];
      }
      router.push("/excel");
    }
  };

  const filteredTools = EXCEL_TOOLS.filter((tool) => {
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
      <JsonLd schema={EXCEL_TOOLS_JSON_LD} />
      {/* Breadcrumb Navigation */}
      <div className="border-b border-gray-100 bg-[#f2f9f0]/40 py-3.5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <Link href="/" className="hover:text-[#2e8016] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#2e8016] font-bold">Excel Tools</span>
          </nav>
        </div>
      </div>

      {/* Page Hero Header */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2f9f0] text-[#2e8016] border border-[#d4ecd0] mb-5 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>Complete Excel (XLSX/CSV) Suite</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Every tool you need to work with{" "}
          <span className="text-[#2e8016] underline decoration-[#2e8016]/30 underline-offset-4">
            Excel
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Convert spreadsheets to PDF, extract tables from PDFs, convert CSV files, and compress workbooks. 100% free with bank-grade privacy.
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
            <span>High-Speed Table Parsing</span>
          </div>
        </div>
      </section>

      {/* Quick Upload Dropzone */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-14 max-w-5xl">
        <FileDropzone
          colorScheme="excel"
          accept=".xlsx,.xls,.csv,.ods"
          multiple={false}
          buttonText="CHOOSE EXCEL FILES"
          dropText="or drop your XLSX / XLS / CSV files here to begin"
          actionButtonText="Process Spreadsheet"
          onFilesSelected={handleFilesSelected}
        />
      </section>

      {/* Filter and Search Bar Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-8 max-w-6xl">
        <ToolFilterBar
          tabs={CATEGORY_TABS.map((t) => ({ id: t.id, label: t.label, count: t.count }))}
          activeTab={activeCategory}
          onTabChange={(id) => setActiveCategory(id as ExcelCategory)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search Excel tools (e.g., pdf, csv)..."
          format="excel"
          totalResults={filteredTools.length}
        />
      </section>

      {/* Excel Tool Cards Grid */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.id}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                format="excel"
                badge={tool.badge}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 p-8 max-w-lg mx-auto shadow-2xs">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-gray-800">No Excel tools found</h3>
            <p className="text-xs text-gray-500 mt-1">
              Try searching with another term like &quot;pdf&quot; or &quot;csv&quot;.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

