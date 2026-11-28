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
  FileText,
  RotateCcw,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Upload,
} from "lucide-react";

const PDF_TO_WORD_JSON_LD = [
  buildWebApplicationSchema({
    name: "PDF to Word Converter",
    description: "Convert PDF documents to editable Microsoft Word DOCX files online. 100% free with tables, paragraphs, and styling preserved.",
    path: "/pdf-to-word",
    features: [
      "Convert PDF to editable DOCX",
      "Retain formatting, font styles, and tables",
      "Instant browser download",
      "Zero-Storage Guarantee - 100% private",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "PDF Tools", path: "/pdf-tools" },
    { name: "PDF to Word", path: "/pdf-to-word" },
  ]),
  buildHowToSchema({
    name: "How to Convert PDF to Word Online",
    description: "Convert any read-only PDF file into an editable Microsoft Word document in 3 easy steps.",
    steps: [
      { name: "Select PDF Document", text: "Drag and drop or browse to choose the PDF file from your device." },
      { name: "Click Convert", text: "Press 'Convert PDF to Word' to extract text, tables, and document layout into DOCX." },
      { name: "Download DOCX", text: "Download your newly created Word document and open it in Microsoft Word or Google Docs." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Can I edit the converted Word document in Microsoft Word?",
      answer: "Yes! The output is a standard OpenXML .docx file fully compatible with Microsoft Word 2007 through Office 365, Google Docs, Apple Pages, and LibreOffice.",
    },
    {
      question: "Are tables, lists, and headings preserved accurately?",
      answer: "Yes. Our extraction engine analyzes text coordinates and layout geometry to reconstruct native Word tables, headings, and paragraphs.",
    },
    {
      question: "Will my confidential PDF files be stored or shared?",
      answer: "No. Under our Zero-Storage Guarantee, your PDF is processed securely in isolated memory sessions and immediately deleted.",
    },
    {
      question: "Is there any limit or fee to convert PDFs?",
      answer: "No. ApniPDF is 100% free with no hidden fees, page limits, or registration required.",
    },
  ]),
];

const RELATED_TOOLS = [
  {
    title: "Word to PDF",
    description: "Convert DOCX and DOC documents into clean, universal PDF files.",
    href: "/word-to-pdf",
    format: "word" as const,
    badge: "Popular",
  },
  {
    title: "Edit PDF",
    description: "Annotate, draw, stamp, and fill PDF files directly in your web browser.",
    href: "/edit-pdf",
    format: "pdf" as const,
    badge: "New",
  },
  {
    title: "Merge PDF",
    description: "Combine multiple PDF documents into one single organized file.",
    href: "/merge-pdf",
    format: "pdf" as const,
  },
];

export default function PdfToWordPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [convertedBlob, setConvertedBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFilesSelected = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setConvertedBlob(null);
      setErrorMessage(null);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsConverting(true);
    setErrorMessage(null);

    try {
      const docxBlob = await pdfService.convertToDocx(file);
      setConvertedBlob(docxBlob);
    } catch (err: any) {
      console.error("PDF to Word conversion failed:", err);
      setErrorMessage(
        err.message || "Failed to convert PDF to Word. Please ensure your PDF is valid and not password-protected."
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = () => {
    if (!convertedBlob || !file) return;
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    httpService.downloadBlob(convertedBlob, `${baseName}.docx`);
  };

  const resetAll = () => {
    setFile(null);
    setConvertedBlob(null);
    setErrorMessage(null);
  };

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={PDF_TO_WORD_JSON_LD} />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-6">
        <nav className="flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-[#6e3c2e] transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/pdf-tools" className="hover:text-[#6e3c2e] transition-colors">
            PDF Tools
          </Link>
          <span>/</span>
          <span className="text-[#6e3c2e] font-bold">PDF to Word</span>
        </nav>
      </div>

      {/* Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-50 text-[#6e3c2e] border border-amber-200 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#6e3c2e]" />
          <span>Accurate DOCX Re-Creation</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
          Convert <span className="text-[#6e3c2e] underline decoration-amber-300 underline-offset-4">PDF to Word</span> Online
        </h1>

        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Convert read-only PDF files into fully editable Microsoft Word <code className="bg-amber-50 text-[#6e3c2e] px-1.5 py-0.5 rounded text-sm font-semibold">.docx</code> documents with incredible precision. Completely free, no registration required.
        </p>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#6e3c2e]" />
            <span>256-bit TLS Encryption</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#6e3c2e]" />
            <span>Fully Editable DOCX</span>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xl overflow-hidden p-6 sm:p-10 transition-all">
          {!file && (
            <FileDropzone
              accept=".pdf,application/pdf"
              multiple={false}
              buttonText="CHOOSE PDF FILE"
              dropText="or drop your PDF document here"
              colorScheme="pdf"
              badgeText="PDF"
              onFilesSelected={handleFilesSelected}
            />
          )}

          {file && !convertedBlob && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Selected File Card */}
              <div className="p-5 rounded-2xl bg-amber-50/40 border border-amber-200/80 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#6e3c2e] text-white flex items-center justify-center shrink-0 shadow-md">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{file.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to convert
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetAll}
                  disabled={isConverting}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-600 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                >
                  Change File
                </button>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between gap-2">
                  <span>{errorMessage}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMessage(null)}
                    className="text-red-500 hover:text-red-700 font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Action Button */}
              <button
                type="button"
                onClick={handleConvert}
                disabled={isConverting}
                className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-[#6e3c2e] hover:bg-[#582f24] text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-[#6e3c2e]/20 hover:shadow-xl hover:shadow-[#6e3c2e]/30 transition-all duration-200 disabled:opacity-60 cursor-pointer"
              >
                {isConverting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Extracting Text &amp; Tables to DOCX...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Convert PDF to Word</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Success State */}
          {convertedBlob && file && (
            <div className="space-y-6 text-center animate-in zoom-in-95 duration-200 py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                  Your Word Document Is Ready!
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Successfully converted <strong>{file.name}</strong> to editable DOCX format.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 max-w-md mx-auto text-left flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center gap-2.5 truncate pr-2">
                  <FileText className="w-4 h-4 text-[#6e3c2e] shrink-0" />
                  <span className="font-semibold truncate">{file.name.replace(/\.[^/.]+$/, "")}.docx</span>
                </div>
                <span className="shrink-0 font-mono text-gray-500">
                  {(convertedBlob.size / 1024).toFixed(1)} KB
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[#6e3c2e] hover:bg-[#582f24] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#6e3c2e]/25 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Word Document (.docx)</span>
                </button>

                <button
                  type="button"
                  onClick={resetAll}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-gray-500" />
                  <span>Convert Another PDF</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#6e3c2e] flex items-center justify-center mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">True Native Formatting</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Paragraphs, tabular lines, bullets, bold text, and alignments are transformed into native Microsoft Word elements.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#6e3c2e] flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Strict Confidentiality</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Zero permanent storage. Documents are held in temporary memory sessions only for conversion and immediately cleared.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#6e3c2e] flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Universal DOCX Output</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Opens cleanly across all versions of Microsoft Word, Google Docs, Apple Pages, WPS Office, and LibreOffice.
            </p>
          </div>
        </div>
      </div>

      {/* How To Steps */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl mb-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-[#6e3c2e] border border-amber-200 mb-3">
            <Upload className="w-3.5 h-3.5 text-[#6e3c2e]" />
            <span>Simple Workflow</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            How to Convert PDF to Word in 3 Simple Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-[#6e3c2e] text-white font-black text-sm flex items-center justify-center mb-4">
              1
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Select PDF File</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Upload your PDF document by dropping it into the zone or choosing it from your storage.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-[#6e3c2e] text-white font-black text-sm flex items-center justify-center mb-4">
              2
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Automatic Extraction</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Click Convert. Our AI-assisted parser translates PDF layout blocks into formatted Word paragraphs and tables.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-[#6e3c2e] text-white font-black text-sm flex items-center justify-center mb-4">
              3
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Download &amp; Edit</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Download your .docx file instantly and start editing text and tables directly in Microsoft Word.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-[#6e3c2e] border border-amber-200 mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-[#6e3c2e]" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <Accordion allowMultiple={false} className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e]">
              Can I edit the converted Word document in Microsoft Word?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Yes! The output is a standard OpenXML .docx file fully compatible with Microsoft Word 2007 through Office 365, Google Docs, Apple Pages, and LibreOffice.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e]">
              Are tables, lists, and headings preserved accurately?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Yes. Our extraction engine analyzes text coordinates and layout geometry to reconstruct native Word tables, headings, and paragraphs.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e]">
              Will my confidential PDF files be stored or shared?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              No. Under our Zero-Storage Guarantee, your PDF is processed securely in isolated memory sessions and immediately deleted.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-4" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e]">
              Is there any limit or fee to convert PDFs?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              No. ApniPDF is 100% free with no hidden fees, page limits, or registration required.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Related Tools */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8 border-b border-gray-200 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900">Explore More Tools</h2>
            <p className="text-xs text-gray-500 mt-1">Convert, edit, and organize all your documents in one place.</p>
          </div>
          <Link
            href="/pdf-tools"
            className="text-xs font-bold text-[#6e3c2e] hover:text-[#582f24] flex items-center gap-1 transition-colors"
          >
            <span>All PDF Tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {RELATED_TOOLS.map((tool) => (
            <ToolCard key={tool.title} {...tool} />
          ))}
        </div>
      </div>
    </main>
  );
}

