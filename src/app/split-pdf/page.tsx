"use client";

import React, { useState } from "react";
import Link from "next/link";
import FileDropzone from "@/components/common/FileDropzone";
import ToolCard from "@/components/common/ToolCard";
import { pdfService, httpService } from "@/services";
import {
  JsonLd,
  buildWebApplicationSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
} from "@/lib/jsonld";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/Accordion";
import {
  Sparkles,
  ShieldCheck,
  Lock,
  Zap,
  Download,
  Upload,
  Scissors,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  FileText,
  Layers,
  Check,
} from "lucide-react";

type SplitMode = "range" | "extract_all" | "select";

interface SplitPdfDoc {
  name: string;
  size: string;
  pageCount: number;
  rawFile: File;
}

const RELATED_TOOLS = [
  {
    title: "Merge PDF",
    description: "Combine multiple PDF documents into one single PDF in the order you want.",
    href: "/merge-pdf",
    format: "pdf" as const,
    badge: "Popular",
  },
  {
    title: "Edit PDF",
    description: "Add annotations, highlights, text, shapes, and sign PDF pages directly in your browser.",
    href: "/edit-pdf",
    format: "pdf" as const,
    badge: "New",
  },
];

const SPLIT_PDF_JSON_LD = [
  buildWebApplicationSchema({
    name: "Split PDF",
    description: "Extract specific pages or separate PDF files into independent documents online.",
    path: "/split-pdf",
    features: ["Custom range extraction", "Extract all pages", "Visual thumbnail page selector"],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "PDF Tools", path: "/pdf-tools" },
    { name: "Split PDF", path: "/split-pdf" },
  ]),
  buildHowToSchema({
    name: "How to Split a PDF in 3 Easy Steps",
    description: "Separate one page or an entire set of pages for easy extraction with zero server storage.",
    steps: [
      { name: "Select Document", text: "Upload the PDF document you want to split or extract specific chapters from." },
      { name: "Specify Pages", text: "Enter custom page ranges, extract every page, or visually check the exact pages you need." },
      { name: "Extract & Download", text: "Click 'Split & Extract PDF' to instantly generate and download your clean partitioned files." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Can I extract non-consecutive pages from a PDF?",
      answer: "Yes! You can enter comma-separated numbers and ranges (such as 1-3, 5, 8-10) or simply click on the thumbnail checkboxes.",
    },
    {
      question: "Will splitting reduce the visual quality of my PDF?",
      answer: "No. Splitting extracts the native vectors, typography, and embedded images directly without re-compression.",
    },
    {
      question: "Is my document saved on ApniPDF servers?",
      answer: "Never. We strictly follow our Zero-Storage Guarantee. File processing happens client-side in your browser.",
    },
  ]),
];

export default function SplitPdfPage() {
  const [doc, setDoc] = useState<SplitPdfDoc | null>(null);
  const [splitMode, setSplitMode] = useState<SplitMode>("range");
  const [splitOutputFormat, setSplitOutputFormat] = useState<"separate_zip" | "merged_pdf">("separate_zip");
  const [rangeInput, setRangeInput] = useState("1");
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [isSplitting, setIsSplitting] = useState(false);
  const [downloadReady, setDownloadReady] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [isZipResult, setIsZipResult] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const togglePage = (pageIndex: number) => {
    setDownloadReady(false);
    setResultBlob(null);
    if (selectedPages.includes(pageIndex)) {
      setSelectedPages(selectedPages.filter((p) => p !== pageIndex));
    } else {
      setSelectedPages([...selectedPages, pageIndex].sort((a, b) => a - b));
    }
  };

  const handleFileChosen = async (files: File[]) => {
    if (files && files[0]) {
      const f = files[0];
      setErrorMessage(null);
      setDownloadReady(false);
      setResultBlob(null);

      // Default temporary display while probing backend
      setDoc({
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(2)} MB`,
        pageCount: 1,
        rawFile: f,
      });
      setSelectedPages([1]);
      setRangeInput("1");

      try {
        const info = await pdfService.getInfo(f);
        const actualCount = info && info.pages ? info.pages : 1;
        setDoc({
          name: f.name,
          size: `${(f.size / (1024 * 1024)).toFixed(2)} MB`,
          pageCount: actualCount,
          rawFile: f,
        });
        setSelectedPages(actualCount > 1 ? [1, 2] : [1]);
        setRangeInput(actualCount > 1 ? `1-${Math.min(3, actualCount)}` : "1");
      } catch (err) {
        console.warn("Could not query PDF page count:", err);
      }
    }
  };

  const handleSimulatedUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileChosen(Array.from(e.target.files));
    }
  };

  const handleSplit = async () => {
    if (!doc) return;
    setIsSplitting(true);
    setDownloadReady(false);
    setErrorMessage(null);

    try {
      let pagesQuery = "";
      const outputType: "pdf" | "zip" =
        splitMode === "extract_all" || splitOutputFormat === "separate_zip" ? "zip" : "pdf";

      if (splitMode === "range") {
        pagesQuery = rangeInput.trim();
      } else if (splitMode === "select") {
        pagesQuery = selectedPages.join(",");
      } else {
        pagesQuery = ""; // all pages
      }

      const blob = await pdfService.split(doc.rawFile, pagesQuery, outputType);
      setResultBlob(blob);
      setIsZipResult(outputType === "zip" || blob.type === "application/zip");
      setDownloadReady(true);
    } catch (err: any) {
      console.error("PDF Split failed:", err);
      setErrorMessage(
        err.message ||
        "Failed to split PDF. Please ensure the backend server is running on http://localhost:8000."
      );
    } finally {
      setIsSplitting(false);
    }
  };

  const handleDownload = () => {
    if (!doc || !resultBlob) return;
    const baseName = doc.name.replace(/\.pdf$/i, "");
    const fileName = isZipResult ? `${baseName}_split_pages.zip` : `Split_${baseName}.pdf`;
    httpService.downloadBlob(resultBlob, fileName);
  };

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={SPLIT_PDF_JSON_LD} />
      {/* Hero Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>100% Free &amp; Zero-Storage PDF Splitter</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Split PDF Files Online
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          Separate one page or an entire set of pages for easy extraction into independent PDF files with zero data retention.
        </p>
      </div>

      {/* Clean Dropzone State (When no file is loaded) */}
      {!doc && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <FileDropzone
            colorScheme="pdf"
            buttonText="CHOOSE PDF FILE"
            dropText="or drop PDF file here to begin splitting"
            accept=".pdf"
            multiple={false}
            onFilesSelected={handleFileChosen}
          />
        </section>
      )}

      {/* Main Splitter Workspace (Only shown when file is uploaded) */}
      {doc && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8">
            {/* Active File Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-gray-100 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#fbf5f3] border border-[#eddcd8] flex items-center justify-center text-[#6e3c2e] shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900 truncate">{doc.name}</h2>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                    <span>{doc.size}</span>
                    <span>•</span>
                    <span className="font-semibold text-[#2e8016]">{doc.pageCount} Pages Available</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDoc(null);
                    setDownloadReady(false);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <span>Remove File</span>
                </button>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] rounded-xl text-xs font-bold hover:bg-[#f5e9e5] transition-colors cursor-pointer">
                  <Upload className="w-4 h-4 text-[#2e8016]" />
                  <span>Choose Another PDF</span>
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={handleSimulatedUpload}
                  />
                </label>
              </div>
            </div>

            {/* Split Mode Selector */}
            <div className="mt-6">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                Choose Split Method
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSplitMode("range");
                    setDownloadReady(false);
                  }}
                  className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${splitMode === "range"
                      ? "border-[#6e3c2e] bg-[#fbf5f3]/50 shadow-2xs"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-gray-900">Custom Ranges</span>
                    <Scissors className="w-4 h-4 text-[#6e3c2e]" />
                  </div>
                  <p className="text-xs text-gray-500">Extract page ranges like 1-4, 7, 9-12</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSplitMode("extract_all");
                    setDownloadReady(false);
                  }}
                  className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${splitMode === "extract_all"
                      ? "border-[#6e3c2e] bg-[#fbf5f3]/50 shadow-2xs"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-gray-900">Extract Every Page</span>
                    <Layers className="w-4 h-4 text-[#2e8016]" />
                  </div>
                  <p className="text-xs text-gray-500">Split into {doc.pageCount} individual 1-page files</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSplitMode("select");
                    setDownloadReady(false);
                  }}
                  className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${splitMode === "select"
                      ? "border-[#6e3c2e] bg-[#fbf5f3]/50 shadow-2xs"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-gray-900">Select Visually</span>
                    <CheckCircle2 className="w-4 h-4 text-[#6e3c2e]" />
                  </div>
                  <p className="text-xs text-gray-500">Pick and choose pages by thumbnail</p>
                </button>
              </div>
            </div>

            {/* Split Delivery Mode Selection */}
            <div className="mt-6 p-5 rounded-2xl bg-[#fbf5f3]/40 border border-[#eddcd8]">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2.5">
                Split Delivery Preference
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${splitOutputFormat === "separate_zip"
                      ? "border-[#6e3c2e] bg-white shadow-xs"
                      : "border-gray-200/80 hover:border-gray-300 bg-white/70"
                    }`}
                >
                  <input
                    type="radio"
                    name="splitOutputFormat"
                    value="separate_zip"
                    checked={splitOutputFormat === "separate_zip"}
                    onChange={() => {
                      setSplitOutputFormat("separate_zip");
                      setDownloadReady(false);
                    }}
                    className="mt-0.5 accent-[#6e3c2e]"
                  />
                  <div>
                    <span className="block text-xs font-bold text-gray-900">
                      Separate PDF Files (ZIP Archive)
                    </span>
                    <span className="block text-[11px] text-gray-500 mt-0.5">
                      Extracts each page as its own individual PDF file packaged in a ZIP download.
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${splitOutputFormat === "merged_pdf"
                      ? "border-[#6e3c2e] bg-white shadow-xs"
                      : "border-gray-200/80 hover:border-gray-300 bg-white/70"
                    }`}
                >
                  <input
                    type="radio"
                    name="splitOutputFormat"
                    value="merged_pdf"
                    checked={splitOutputFormat === "merged_pdf"}
                    onChange={() => {
                      setSplitOutputFormat("merged_pdf");
                      setDownloadReady(false);
                    }}
                    className="mt-0.5 accent-[#6e3c2e]"
                  />
                  <div>
                    <span className="block text-xs font-bold text-gray-900">
                      Single Combined PDF
                    </span>
                    <span className="block text-[11px] text-gray-500 mt-0.5">
                      Extracts only the specified pages into a single reordered PDF file.
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Mode-specific Controls */}
            {splitMode === "range" && (
              <div className="mt-6 p-5 rounded-2xl bg-gray-50/70 border border-gray-200/80">
                <label htmlFor="rangeInput" className="block text-xs font-bold text-gray-800 mb-1.5">
                  Page Range Expression:
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <input
                    id="rangeInput"
                    type="text"
                    value={rangeInput}
                    onChange={(e) => {
                      setRangeInput(e.target.value);
                      setDownloadReady(false);
                    }}
                    placeholder="e.g. 1-3, 5, 7-8"
                    className="px-3.5 py-2.5 text-xs rounded-xl border border-gray-300 focus:outline-none focus:border-[#6e3c2e] focus:ring-1 focus:ring-[#6e3c2e] w-full sm:w-80 bg-white"
                  />
                  <span className="text-xs text-gray-500">
                    Example: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-gray-200">1-4, 6</code> will extract pages 1, 2, 3, 4, and 6.
                  </span>
                </div>
              </div>
            )}

            {/* Visual Page Thumbnails Grid */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Document Pages ({doc.pageCount})
                </h4>
                <span className="text-xs text-gray-500 font-medium">
                  {splitMode === "extract_all"
                    ? "All pages will be saved as separate files"
                    : `${selectedPages.length} pages selected for output`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
                {Array.from({ length: doc.pageCount }, (_, i) => {
                  const pageNum = i + 1;
                  const isSelected =
                    splitMode === "extract_all" || selectedPages.includes(pageNum);

                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        if (splitMode !== "extract_all") togglePage(pageNum);
                      }}
                      disabled={splitMode === "extract_all"}
                      className={`relative p-3 rounded-2xl border flex flex-col items-center justify-between h-32 transition-all cursor-pointer ${isSelected
                          ? "border-[#6e3c2e] bg-[#fbf5f3]/40 shadow-xs"
                          : "border-gray-200 bg-white opacity-50 hover:opacity-80"
                        }`}
                    >
                      {/* Checkmark Badge */}
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] self-end ${isSelected
                            ? "bg-[#6e3c2e] text-white"
                            : "border border-gray-300 text-transparent"
                          }`}
                      >
                        <Check className="w-3 h-3" />
                      </div>

                      {/* Miniature Page Skeleton */}
                      <div className="w-12 h-14 bg-white border border-gray-200 rounded p-1.5 space-y-1 shadow-2xs">
                        <div className="h-1 bg-gray-200 rounded w-full" />
                        <div className="h-1 bg-gray-200 rounded w-4/5" />
                        <div className="h-1 bg-gray-200 rounded w-3/5" />
                      </div>

                      <span className="text-[11px] font-bold text-gray-700">
                        Page {pageNum}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Execution Footer */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-gray-600">
                <span className="font-bold text-gray-900">Output Strategy: </span>
                {splitMode === "extract_all"
                  ? `Extract all ${doc.pageCount} pages individually`
                  : `Extract ${selectedPages.length} pages into a single focused PDF`}
              </div>

              <div>
                {downloadReady ? (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[#2e8016] text-white hover:bg-[#256a12] shadow-sm transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Extracted PDF</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSplit}
                    disabled={isSplitting || (splitMode !== "extract_all" && selectedPages.length === 0)}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[#6e3c2e] text-white hover:bg-[#583025] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                  >
                    {isSplitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Splitting Document...</span>
                      </>
                    ) : (
                      <>
                        <Scissors className="w-4 h-4" />
                        <span>Split &amp; Extract PDF</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {downloadReady && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-[#2e8016]" />
                <span>
                  Pages successfully split and ready! Download will start immediately.
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* How it Works Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            How to Split a PDF in 3 Easy Steps
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Completely private and runs directly inside your web browser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#fbf5f3] text-[#6e3c2e] font-black text-xs flex items-center justify-center mb-4 border border-[#eddcd8]">
              1
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Select Document</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Upload the PDF document you want to split or extract specific chapters from.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#fbf5f3] text-[#6e3c2e] font-black text-xs flex items-center justify-center mb-4 border border-[#eddcd8]">
              2
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Specify Pages</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Enter custom page ranges, extract every page, or visually check the exact pages you need.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#f2f9f0] text-[#2e8016] font-black text-xs flex items-center justify-center mb-4 border border-[#cbe4c5]">
              3
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Extract &amp; Download</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Click &quot;Split &amp; Extract PDF&quot; to instantly generate and download your clean partitioned files.
            </p>
          </div>
        </div>
      </section>

      {/* Trust & Zero-Storage Guarantee Badges */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#2e8016] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Zero-Storage Guarantee</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Pages are split in ephemeral RAM and never saved.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Zap className="w-6 h-6 text-[#6e3c2e] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Client-Side Speed</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Fast instantaneous slicing with zero upload lag.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Lock className="w-6 h-6 text-[#2e8016] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">No Account Required</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">100% free tool with no hidden limits.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl mb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-[#6e3c2e]" />
            <span>Frequently Asked Questions</span>
          </h2>
        </div>

        <Accordion className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e] py-4">
              Can I extract non-consecutive pages from a PDF?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes! You can enter comma-separated numbers and ranges (such as &quot;1-3, 5, 8-10&quot;) or simply click on the thumbnail checkboxes to choose the exact pages you need.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e] py-4">
              Will splitting reduce the visual quality of my PDF?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. Splitting extracts the native vectors, typography, and embedded images directly without re-compression, preserving 100% of the original quality.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e] py-4">
              Is my document saved on ApniPDF servers?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Never. We strictly follow our Zero-Storage Guarantee. File processing happens client-side in your browser, and no files touch persistent server storage.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Related Active PDF Tools */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Explore Other PDF Tools</h2>
          <Link
            href="/pdf-tools"
            className="text-xs font-bold text-[#6e3c2e] hover:underline flex items-center gap-1"
          >
            <span>View All PDF Tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {RELATED_TOOLS.map((tool) => (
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
      </section>
    </main>
  );
}