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
  FileText,
  RotateCcw,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Upload,
} from "lucide-react";

const WORD_TO_PDF_JSON_LD = [
  buildWebApplicationSchema({
    name: "Word to PDF Converter",
    description: "Convert Word documents (.docx, .doc) to high-quality PDF files instantly online. 100% free with original layout preserved.",
    path: "/word-to-pdf",
    features: [
      "Convert DOCX and DOC to standard PDF",
      "Preserve tables, fonts, headings, and margins",
      "Instant browser download",
      "Zero-Storage Guarantee - 100% private",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Word Tools", path: "/word-tools" },
    { name: "Word to PDF", path: "/word-to-pdf" },
  ]),
  buildHowToSchema({
    name: "How to Convert Word to PDF Online",
    description: "Convert your Microsoft Word documents to professional PDF files in 3 easy steps.",
    steps: [
      { name: "Select Word File", text: "Drag and drop or select your .docx or .doc file from your device." },
      { name: "Click Convert", text: "Press 'Convert Word to PDF' to process your document with high-fidelity formatting." },
      { name: "Download PDF", text: "Download your newly generated PDF document instantly." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Will my document's formatting, tables, and fonts stay identical?",
      answer: "Yes! Our conversion engine accurately translates Word paragraphs, styles, headings, tables, and alignments into standardized vector PDF pages.",
    },
    {
      question: "Can I convert older legacy .doc files as well as .docx?",
      answer: "Yes. Both modern .docx (Word 2007+) and legacy .doc (Word 97-2003) formats are supported seamlessly.",
    },
    {
      question: "Are my documents saved or inspected on your servers?",
      answer: "Never. Under our strict Zero-Storage Guarantee, files are processed in ephemeral memory sessions solely to perform the conversion and are instantly removed.",
    },
    {
      question: "Is there any watermark added to the generated PDF?",
      answer: "No. All PDF files generated with ApniPDF are completely free of watermarks or restrictions.",
    },
  ]),
];

const RELATED_TOOLS = [
  {
    title: "PDF to Word",
    description: "Convert read-only PDF documents back into fully editable DOCX Word files.",
    href: "/pdf-to-word",
    format: "pdf" as const,
    badge: "Popular",
  },
  {
    title: "Edit Word",
    description: "Edit text, paragraphs, headings, and formatting in Word files directly online.",
    href: "/edit-word",
    format: "word" as const,
    badge: "New",
  },
  {
    title: "Merge Word",
    description: "Combine multiple DOCX documents into one single comprehensive file.",
    href: "/merge-word",
    format: "word" as const,
  },
];

export default function WordToPdfPage() {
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
      const pdfBlob = await wordService.convertToPdf(file);
      setConvertedBlob(pdfBlob);
    } catch (err: any) {
      console.error("Word to PDF conversion failed:", err);
      setErrorMessage(
        err.message || "Failed to convert Word document to PDF. Please try again with a valid .docx or .doc file."
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = () => {
    if (!convertedBlob || !file) return;
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    httpService.downloadBlob(convertedBlob, `${baseName}.pdf`);
  };

  const resetAll = () => {
    setFile(null);
    setConvertedBlob(null);
    setErrorMessage(null);
  };

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={WORD_TO_PDF_JSON_LD} />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-6">
        <nav className="flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-blue-700 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/word-tools" className="hover:text-blue-700 transition-colors">
            Word Tools
          </Link>
          <span>/</span>
          <span className="text-blue-700 font-bold">Word to PDF</span>
        </nav>
      </div>

      {/* Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-blue-50 text-blue-800 border border-blue-200 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>High Fidelity Document Converter</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
          Convert <span className="text-blue-600 underline decoration-blue-300 underline-offset-4">Word to PDF</span> Online
        </h1>

        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Transform your Microsoft Word <code className="bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded text-sm font-semibold">.docx</code> and <code className="bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded text-sm font-semibold">.doc</code> files into clean, professional PDF documents. Completely free, no registration required.
        </p>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>256-bit TLS Encryption</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-blue-600" />
            <span>No Watermark</span>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xl overflow-hidden p-6 sm:p-10 transition-all">
          {!file && (
            <FileDropzone
              accept=".docx,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword"
              multiple={false}
              buttonText="CHOOSE WORD FILE"
              dropText="or drop your DOCX / DOC file here"
              colorScheme="word"
              badgeText="WORD"
              onFilesSelected={handleFilesSelected}
            />
          )}

          {file && !convertedBlob && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Selected File Card */}
              <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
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
                className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-blue-600/20 hover:shadow-xl hover:shadow-blue-600/30 transition-all duration-200 disabled:opacity-60 cursor-pointer"
              >
                {isConverting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Converting to PDF...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Convert Word to PDF</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Success State */}
          {convertedBlob && file && (
            <div className="space-y-6 text-center animate-in zoom-in-95 duration-200 py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                  Your PDF Is Ready!
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Successfully converted <strong>{file.name}</strong> to professional PDF.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 max-w-md mx-auto text-left flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center gap-2.5 truncate pr-2">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="font-semibold truncate">{file.name.replace(/\.[^/.]+$/, "")}.pdf</span>
                </div>
                <span className="shrink-0 font-mono text-gray-500">
                  {(convertedBlob.size / 1024).toFixed(1)} KB
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF Document</span>
                </button>

                <button
                  type="button"
                  onClick={resetAll}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-gray-500" />
                  <span>Convert Another File</span>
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
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Original Formatting Preserved</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Fonts, heading sizes, lists, tables, and paragraph margins are precisely mapped into standardized A4 PDF pages.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Private &amp; Secure</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Encrypted with high-grade 256-bit TLS. Under our Zero-Storage Guarantee, your confidential files are never saved to disk.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Universal PDF Compatibility</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              The resulting PDF opens perfectly on all phones, tablets, Mac, Windows, Linux, and modern web browsers.
            </p>
          </div>
        </div>
      </div>

      {/* How To Steps */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl mb-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-800 border border-blue-200 mb-3">
            <Upload className="w-3.5 h-3.5 text-blue-600" />
            <span>Simple Workflow</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            How to Convert Word to PDF in 3 Simple Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center mb-4">
              1
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Select Word Document</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Drag and drop your DOCX or DOC file onto the dropzone or choose it from your files.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center mb-4">
              2
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Convert Instantly</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Click the Convert button. Our engine compiles the text, tables, and styling into a vector PDF.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black text-sm flex items-center justify-center mb-4">
              3
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Download Your PDF</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Save your converted PDF file immediately to your computer or mobile device.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-800 border border-blue-200 mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <Accordion allowMultiple={false} className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-700">
              Will my document's formatting, tables, and fonts stay identical?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Yes! Our conversion engine accurately translates Word paragraphs, styles, headings, tables, and alignments into standardized vector PDF pages.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-700">
              Can I convert older legacy .doc files as well as .docx?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Yes. Both modern .docx (Word 2007+) and legacy .doc (Word 97-2003) formats are supported seamlessly.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-700">
              Are my documents saved or inspected on your servers?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Never. Under our strict Zero-Storage Guarantee, files are processed in ephemeral memory sessions solely to perform the conversion and are instantly removed.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-4" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-700">
              Is there any watermark added to the generated PDF?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              No. All PDF files generated with ApniPDF are completely free of watermarks or restrictions.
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
            href="/word-tools"
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors"
          >
            <span>All Word Tools</span>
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

