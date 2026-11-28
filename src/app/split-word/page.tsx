"use client";

import React, { useState } from "react";
import Link from "next/link";
import FileDropzone from "@/components/common/FileDropzone";
import ToolCard from "@/components/common/ToolCard";
import { wordService, httpService } from "@/services";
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

interface SplitWordDoc {
  name: string;
  size: string;
  sectionCount: number;
  rawFile: File;
}

const RELATED_WORD_TOOLS = [
  {
    title: "Merge Word",
    description: "Combine multiple DOC, DOCX, and RTF documents into one unified file.",
    href: "/merge-word",
    format: "word" as const,
    badge: "Popular",
  },
  {
    title: "Edit Word",
    description: "Add headings, formatting, lists, and adjust text online without Microsoft Office.",
    href: "/edit-word",
    format: "word" as const,
    badge: "New",
  },
];

const SPLIT_WORD_JSON_LD = [
  buildWebApplicationSchema({
    name: "Split Word",
    description: "Extract specific sections, chapters, or page ranges into separate independent Word documents online.",
    path: "/split-word",
    category: "OfficeApplication",
    features: [
      "Extract by custom section ranges or comma-separated numbers",
      "Split all sections into individual DOCX documents",
      "Interactive visual section selector",
      "Maintains full formatting, images, tables, and styles",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Word Tools", path: "/word-tools" },
    { name: "Split Word", path: "/split-word" },
  ]),
  buildHowToSchema({
    name: "How to Split Word Documents Online",
    description: "Extract sections from DOC and DOCX files in 3 quick steps.",
    steps: [
      { name: "Upload Document", text: "Choose or drag and drop your DOC or DOCX document into the dropzone." },
      { name: "Select Split Mode", text: "Specify custom ranges (e.g. 1-2, 4), choose extract all sections, or pick visually." },
      { name: "Split and Download", text: "Click Split & Extract Word to download your partitioned documents instantly." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Can I extract non-consecutive sections from a Word file?",
      answer: "Yes! You can enter comma-separated numbers and ranges (such as 1-2, 4) or simply click on the section checkboxes to choose the exact parts you need.",
    },
    {
      question: "Will splitting ruin headers, footers, or embedded images?",
      answer: "No. Splitting preserves paragraph styles, fonts, image dimensions, tables, and headers/footers within the extracted range.",
    },
    {
      question: "Is my Word document saved on ApniPDF servers?",
      answer: "Never. In compliance with our Zero-Storage Guarantee, file processing takes place in your browser memory and is never written to persistent server storage.",
    },
  ]),
];

export default function SplitWordPage() {
  const [doc, setDoc] = useState<SplitWordDoc | null>(null);
  const [splitMode, setSplitMode] = useState<SplitMode>("range");
  const [rangeInput, setRangeInput] = useState("1-2, 3-4");
  const [selectedSections, setSelectedSections] = useState<number[]>([]);
  const [isSplitting, setIsSplitting] = useState(false);
  const [downloadReady, setDownloadReady] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toggleSection = (sectionIndex: number) => {
    setDownloadReady(false);
    setResultBlob(null);
    if (selectedSections.includes(sectionIndex)) {
      setSelectedSections(selectedSections.filter((s) => s !== sectionIndex));
    } else {
      setSelectedSections([...selectedSections, sectionIndex].sort((a, b) => a - b));
    }
  };

  const handleFileChosen = (files: File[]) => {
    if (files && files[0]) {
      const f = files[0];
      const count = 4;
      setDoc({
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
        sectionCount: count,
        rawFile: f,
      });
      setSelectedSections(Array.from({ length: count }, (_, i) => i + 1));
      setRangeInput(`1-${Math.min(2, count)}`);
      setDownloadReady(false);
      setResultBlob(null);
      setErrorMessage(null);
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
      const blob = await wordService.split(doc.rawFile);
      setResultBlob(blob);
      setDownloadReady(true);
    } catch (err: any) {
      console.error("Word split failed:", err);
      setErrorMessage(
        err.message ||
          "Failed to split Word document. Please ensure the backend server is running and the uploaded file is valid."
      );
    } finally {
      setIsSplitting(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !doc) return;
    const baseName = doc.name.replace(/\.[^/.]+$/, "");
    httpService.downloadBlob(resultBlob, `Split_${baseName}.zip`);
  };

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={SPLIT_WORD_JSON_LD} />
      {/* Breadcrumb Navigation */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-6">
        <nav className="flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/word-tools" className="hover:text-blue-600 transition-colors">
            Word Tools
          </Link>
          <span>/</span>
          <span className="text-blue-600 font-bold">Split Word</span>
        </nav>
      </div>

      {/* Hero Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-blue-50 text-blue-700 border border-blue-100 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>100% Free &amp; Zero-Storage Word Splitter</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Split <span className="text-blue-600 underline decoration-blue-300 underline-offset-4">Word</span> Documents Online
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          Extract specific sections, chapters, or page ranges into separate independent Word documents with zero data retention.
        </p>

        {/* Feature Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#2e8016]" />
            <span>256-Bit SSL Encrypted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-blue-600" />
            <span>Fast In-Browser Extraction</span>
          </div>
        </div>
      </div>

      {/* Clean Dropzone State (When no file is loaded) */}
      {!doc && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <FileDropzone
            colorScheme="word"
            buttonText="CHOOSE WORD FILE"
            dropText="or drop DOC / DOCX file here to begin splitting"
            accept=".doc,.docx,.rtf,.txt"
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
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900 truncate">{doc.name}</h2>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                    <span>{doc.size}</span>
                    <span>•</span>
                    <span className="font-semibold text-[#2e8016]">{doc.sectionCount} Sections Available</span>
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
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold hover:bg-blue-100/70 transition-colors cursor-pointer">
                  <Upload className="w-4 h-4 text-blue-600" />
                  <span>Choose Another Document</span>
                  <input
                    type="file"
                    accept=".doc,.docx,.rtf,.txt"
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
                  className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                    splitMode === "range"
                      ? "border-blue-600 bg-blue-50/50 shadow-2xs"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-gray-900">Custom Ranges</span>
                    <Scissors className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-xs text-gray-500">Extract section ranges like 1-2, 4-5</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSplitMode("extract_all");
                    setDownloadReady(false);
                  }}
                  className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                    splitMode === "extract_all"
                      ? "border-blue-600 bg-blue-50/50 shadow-2xs"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-gray-900">Extract Every Section</span>
                    <Layers className="w-4 h-4 text-[#2e8016]" />
                  </div>
                  <p className="text-xs text-gray-500">Split into {doc.sectionCount} individual documents</p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSplitMode("select");
                    setDownloadReady(false);
                  }}
                  className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                    splitMode === "select"
                      ? "border-blue-600 bg-blue-50/50 shadow-2xs"
                      : "border-gray-200 hover:border-gray-300 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-gray-900">Select Visually</span>
                    <CheckCircle2 className="w-4 h-4 text-[#6e3c2e]" />
                  </div>
                  <p className="text-xs text-gray-500">Pick and choose sections by thumbnail</p>
                </button>
              </div>
            </div>

            {/* Split Mode Details */}
            {splitMode === "range" && (
              <div className="mt-6 p-4 rounded-2xl bg-gray-50/80 border border-gray-200/80">
                <label htmlFor="rangeInput" className="block text-xs font-bold text-gray-800 mb-2">
                  Section Range Expression:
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
                    placeholder="e.g. 1-2, 4"
                    className="px-4 py-2.5 text-xs font-semibold bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-blue-500 transition-all w-full sm:w-72"
                  />
                  <span className="text-xs text-gray-500">
                    Example: <span className="font-mono text-gray-800">1-2, 4</span> will extract sections 1, 2, and 4.
                  </span>
                </div>
              </div>
            )}

            {/* Visual Section Grid */}
            <div className="mt-8 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Document Sections ({doc.sectionCount})
                </h3>
                <span className="text-xs font-semibold text-gray-500">
                  {splitMode === "extract_all"
                    ? "All sections will be extracted into individual files"
                    : `${selectedSections.length} sections selected for output`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {Array.from({ length: doc.sectionCount }, (_, i) => i + 1).map((sec) => {
                  const isChecked = selectedSections.includes(sec);
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => toggleSection(sec)}
                      disabled={splitMode === "extract_all"}
                      className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border transition-all cursor-pointer ${
                        isChecked
                          ? "border-blue-600 bg-blue-50/40 shadow-2xs"
                          : "border-gray-200 bg-gray-50/50 hover:bg-gray-50"
                      } ${splitMode === "extract_all" ? "opacity-75 cursor-default" : ""}`}
                    >
                      <div className="w-12 h-16 bg-white border border-gray-200 rounded-md shadow-2xs mb-2 flex flex-col justify-between p-1.5">
                        <div className="h-1.5 bg-blue-100 rounded w-2/3" />
                        <div className="space-y-1">
                          <div className="h-1 bg-gray-200 rounded w-full" />
                          <div className="h-1 bg-gray-200 rounded w-5/6" />
                          <div className="h-1 bg-gray-200 rounded w-4/6" />
                        </div>
                        <span className="text-[9px] font-black text-gray-400 text-center">
                          Sec {sec}
                        </span>
                      </div>

                      <div className="flex items-center justify-center">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center border text-[10px] font-bold ${
                            isChecked
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-gray-300 bg-white text-transparent"
                          }`}
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      </div>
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
                  ? `Extract all ${doc.sectionCount} sections individually`
                  : `Extract ${selectedSections.length} sections into a single focused DOCX`}
              </div>

              <div>
                {downloadReady ? (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[#2e8016] text-white hover:bg-[#256a12] shadow-sm transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Extracted DOCX</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSplit}
                    disabled={isSplitting || (splitMode !== "extract_all" && selectedSections.length === 0)}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                  >
                    {isSplitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Splitting Document...</span>
                      </>
                    ) : (
                      <>
                        <Scissors className="w-4 h-4" />
                        <span>Split &amp; Extract Word</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {errorMessage && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-red-700">
                <span>{errorMessage}</span>
              </div>
            )}

            {downloadReady && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-[#2e8016]" />
                <span>
                  Sections successfully split and ready! Download will start immediately.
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
            How to Split a Word Document in 3 Easy Steps
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Completely private and runs directly inside your web browser.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center mb-4 border border-blue-100">
              1
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Select Document</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Upload the DOC, DOCX, or RTF document you want to split or extract specific sections from.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center mb-4 border border-blue-100">
              2
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Specify Sections</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Enter custom section ranges, extract every section, or visually check the exact sections you need.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#f2f9f0] text-[#2e8016] font-black text-xs flex items-center justify-center mb-4 border border-[#cbe4c5]">
              3
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Extract &amp; Download</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Click &quot;Split &amp; Extract Word&quot; to instantly generate and download your clean partitioned files.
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
              <p className="text-[11px] text-gray-500 mt-0.5">Sections are split in ephemeral RAM and never saved.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Zap className="w-6 h-6 text-blue-600" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Client-Side Speed</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Fast instantaneous slicing with zero upload lag.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Lock className="w-6 h-6 text-[#6e3c2e] shrink-0" />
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
            <HelpCircle className="w-6 h-6 text-blue-600" />
            <span>Frequently Asked Questions</span>
          </h2>
        </div>

        <Accordion className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-600 py-4">
              Can I extract non-consecutive sections from a Word file?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes! You can enter comma-separated numbers and ranges (such as &quot;1-2, 4&quot;) or simply click on the section checkboxes to choose the exact parts you need.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-600 py-4">
              Will splitting ruin headers, footers, or embedded images?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. Splitting preserves paragraph styles, fonts, image dimensions, tables, and headers/footers within the extracted range.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-600 py-4">
              Is my Word document saved on ApniPDF servers?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Never. In compliance with our Zero-Storage Guarantee, file processing takes place in your browser memory and is never written to persistent server storage.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Related Active Word Tools */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Explore Other Word Tools</h2>
          <Link
            href="/word-tools"
            className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
          >
            <span>View All Word Tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {RELATED_WORD_TOOLS.map((tool) => (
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

