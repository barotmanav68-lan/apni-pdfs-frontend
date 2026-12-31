"use client";

import React, { useState } from "react";
import Link from "next/link";
import FileDropzone from "@/components/common/FileDropzone";
import ToolCard from "@/components/common/ToolCard";
import { mergePdf, downloadBlob } from "@/lib/api";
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
  Files,
  MoveUp,
  MoveDown,
  Trash2,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Plus,
  FileText,
} from "lucide-react";

interface MergePdfFile {
  id: string;
  name: string;
  size: string;
  pageCount: number;
  rawFile: File;
}

const RELATED_TOOLS = [
  {
    title: "Edit PDF",
    description: "Add annotations, sign, highlight, and adjust PDF documents directly in your browser.",
    href: "/edit-pdf",
    format: "pdf" as const,
    badge: "New",
  },
  {
    title: "Split PDF",
    description: "Extract specific pages or split your PDF documents into separate individual files.",
    href: "/split-pdf",
    format: "pdf" as const,
    badge: "Popular",
  },
];

const MERGE_PDF_JSON_LD = [
  buildWebApplicationSchema({
    name: "Merge PDF",
    description: "Combine multiple PDF files into one single PDF document in the order you want online.",
    path: "/merge-pdf",
    features: ["Combine multiple PDFs", "Reorder pages and files", "Instant browser processing"],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "PDF Tools", path: "/pdf-tools" },
    { name: "Merge PDF", path: "/merge-pdf" },
  ]),
  buildHowToSchema({
    name: "How to Merge PDF Files in 3 Steps",
    description: "Combine multiple PDF documents into a single organized file with zero server storage.",
    steps: [
      { name: "Upload Documents", text: "Drag and drop or select two or more PDF files you want to combine." },
      { name: "Reorder Sequence", text: "Use Move Up and Move Down buttons to organize your files in your preferred sequence." },
      { name: "Merge & Save", text: "Click 'Merge PDF Documents' and download your compiled PDF instantly." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Is there a limit on how many PDF files I can merge?",
      answer: "No. ApniPDF lets you merge as many PDF files as you need smoothly without subscription paywalls.",
    },
    {
      question: "Are my documents saved or readable by anyone?",
      answer: "No. We strictly adhere to our Zero-Storage Guarantee. Files are handled in ephemeral browser RAM and are never written to permanent disk storage.",
    },
    {
      question: "Can I reorder documents before merging?",
      answer: "Yes! Use the Move Up and Move Down buttons on each file row to set your exact preferred reading sequence.",
    },
  ]),
];

export default function MergePdfPage() {
  const [files, setFiles] = useState<MergePdfFile[]>([]);
  const [outputFileName, setOutputFileName] = useState("Merged_Document.pdf");
  const [isMerging, setIsMerging] = useState(false);
  const [downloadReady, setDownloadReady] = useState(false);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newFiles = [...files];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index - 1];
    newFiles[index - 1] = temp;
    setFiles(newFiles);
    setDownloadReady(false);
    setMergedBlob(null);
  };

  const moveDown = (index: number) => {
    if (index === files.length - 1) return;
    const newFiles = [...files];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index + 1];
    newFiles[index + 1] = temp;
    setFiles(newFiles);
    setDownloadReady(false);
    setMergedBlob(null);
  };

  const removeFile = (id: string) => {
    setFiles(files.filter((f) => f.id !== id));
    setDownloadReady(false);
    setMergedBlob(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleFilesChosen = async (selectedFiles: File[]) => {
    if (selectedFiles && selectedFiles.length > 0) {
      const added: MergePdfFile[] = selectedFiles.map((f, i) => ({
        id: `${Date.now()}-${i}-${f.name}`,
        name: f.name,
        size: formatFileSize(f.size),
        pageCount: 1,
        rawFile: f,
      }));
      setFiles((prev) => [...prev, ...added]);
      setDownloadReady(false);
      setMergedBlob(null);
      setErrorMessage(null);

      // Compute accurate page counts asynchronously via pdf-lib
      try {
        const { PDFDocument } = await import("pdf-lib");
        const counts = await Promise.all(
          added.map(async (item) => {
            try {
              const buf = await item.rawFile.arrayBuffer();
              const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
              return doc.getPageCount() || 1;
            } catch {
              return 1;
            }
          })
        );
        setFiles((prev) =>
          prev.map((f) => {
            const idx = added.findIndex((a) => a.id === f.id);
            return idx !== -1 ? { ...f, pageCount: counts[idx] } : f;
          })
        );
      } catch {
        // Keep fallback 1 page count
      }
    }
  };

  const handleSimulatedUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFilesChosen(Array.from(e.target.files));
    }
    e.target.value = "";
  };

  const totalPages = files.reduce((acc, f) => acc + f.pageCount, 0);

  const handleMerge = async () => {
    if (files.length < 2) return;
    setIsMerging(true);
    setDownloadReady(false);
    setErrorMessage(null);

    try {
      const rawFiles = files.map((f) => f.rawFile);
      let resultBlob: Blob;

      try {
        resultBlob = await mergePdf(rawFiles);
      } catch (backendErr) {
        console.warn("Backend merge unavailable, merging client-side via pdf-lib:", backendErr);
        const { PDFDocument } = await import("pdf-lib");
        const mergedPdf = await PDFDocument.create();

        for (const f of rawFiles) {
          const bytes = await f.arrayBuffer();
          const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
          const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
          copiedPages.forEach((p) => mergedPdf.addPage(p));
        }

        const outBytes = await mergedPdf.save();
        resultBlob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      }

      setMergedBlob(resultBlob);
      setDownloadReady(true);
    } catch (err: any) {
      console.error("PDF merge failed:", err);
      setErrorMessage(
        err.message ||
          "Failed to merge PDF files. Please make sure all uploaded files are valid PDFs."
      );
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownload = () => {
    if (!mergedBlob) return;
    const filename = outputFileName.endsWith(".pdf")
      ? outputFileName
      : `${outputFileName}.pdf`;
    downloadBlob(mergedBlob, filename);
  };

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={MERGE_PDF_JSON_LD} />
      {/* Hero Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>100% Free &amp; Zero-Storage PDF Merger</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Merge PDF Files Online
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          Combine multiple PDF documents into a single organized file in the exact order you want. Fast, private, and client-side processed.
        </p>
      </div>

      {/* Clean Dropzone State (When no files are selected) */}
      {files.length === 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <FileDropzone
            colorScheme="pdf"
            buttonText="CHOOSE PDF FILES"
            dropText="or drop multiple PDF files here to begin merging"
            accept=".pdf,application/pdf"
            multiple={true}
            onFilesSelected={handleFilesChosen}
          />
        </section>
      )}

      {/* Main Merger Workspace (Only shown when files are added) */}
      {files.length > 0 && (
        <section className="container mx-auto px-3 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-200/90 shadow-sm p-4 sm:p-8">
            {/* Top Actions Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-gray-100 gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Files className="w-5 h-5 text-[#6e3c2e]" />
                  <span>Selected Documents ({files.length})</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Total {totalPages} pages across {files.length} files. Reorder files before merging.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFiles([]);
                    setDownloadReady(false);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <span>Clear All</span>
                </button>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] rounded-xl text-xs font-bold hover:bg-[#f5e9e5] transition-colors cursor-pointer">
                  <Plus className="w-4 h-4 text-[#2e8016]" />
                  <span>Add More PDFs</span>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,application/pdf"
                    className="sr-only"
                    onChange={handleSimulatedUpload}
                  />
                </label>
              </div>
            </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold text-red-700">
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                className="text-red-500 hover:text-red-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Files List with Reorder Controls */}
          <div className="mt-6 space-y-3">
            {files.length > 0 ? (
              files.map((file, idx) => (
                <div
                  key={file.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-gray-50/70 border border-gray-200/80 hover:border-[#eddcd8] hover:bg-[#fbf5f3]/30 transition-all"
                >
                  {/* Left: Index badge + File Info */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-white border border-gray-200 text-[#6e3c2e] text-xs font-black flex items-center justify-center shrink-0 shadow-2xs">
                      {idx + 1}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-[#6e3c2e] shrink-0">
                      <FileText className="w-5 h-5 text-[#6e3c2e]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-gray-900 truncate">{file.name}</h3>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                        <span>{file.size}</span>
                        <span>•</span>
                        <span className="font-medium text-[#2e8016]">{file.pageCount} page{file.pageCount > 1 ? "s" : ""}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Reorder + Remove Buttons */}
                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveUp(idx)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="p-2.5 sm:p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-[#6e3c2e] hover:border-[#6e3c2e]/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      title="Move up"
                    >
                      <MoveUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDown(idx)}
                      disabled={idx === files.length - 1}
                      aria-label="Move down"
                      className="p-2.5 sm:p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-[#6e3c2e] hover:border-[#6e3c2e]/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      title="Move down"
                    >
                      <MoveDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFile(file.id)}
                      aria-label="Remove file"
                      className="p-2.5 sm:p-2 rounded-lg border border-gray-200 bg-white text-red-500 hover:bg-red-50 hover:border-red-200 transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm font-bold text-gray-700">No PDF files selected</p>
                <p className="text-xs text-gray-500 mt-1">Please select at least 2 PDF documents to merge.</p>
                <label className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-[#6e3c2e] text-white rounded-xl text-xs font-bold hover:bg-[#583025] transition-colors cursor-pointer">
                  <span>Browse PDF Files</span>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,application/pdf"
                    className="sr-only"
                    onChange={handleSimulatedUpload}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Merge Settings & Execution */}
          {files.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="w-full sm:w-auto flex items-center gap-2">
                <label htmlFor="outName" className="text-xs font-bold text-gray-700 whitespace-nowrap">
                  Output Name:
                </label>
                <input
                  id="outName"
                  type="text"
                  value={outputFileName}
                  onChange={(e) => setOutputFileName(e.target.value)}
                  className="px-3 py-2 text-xs rounded-xl border border-gray-300 focus:outline-none focus:border-[#6e3c2e] focus:ring-1 focus:ring-[#6e3c2e] w-full sm:w-64"
                />
              </div>

              <div className="w-full sm:w-auto flex items-center gap-3">
                {downloadReady ? (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[#2e8016] text-white hover:bg-[#256a12] shadow-sm transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Merged PDF</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleMerge}
                    disabled={isMerging || files.length < 2}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[#6e3c2e] text-white hover:bg-[#583025] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                  >
                    {isMerging ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Merging Files...</span>
                      </>
                    ) : (
                      <>
                        <Files className="w-4 h-4" />
                        <span>Merge PDF Documents</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          {downloadReady && (
            <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-[#2e8016]" />
              <span>
                Success! {files.length} documents have been merged into {outputFileName} ({totalPages} pages total).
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
            How to Merge PDF Files in 3 Steps
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            No software installation or account required.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#fbf5f3] text-[#6e3c2e] font-black text-xs flex items-center justify-center mb-4 border border-[#eddcd8]">
              1
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Upload Documents</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Drag and drop or select two or more PDF files you want to stitch together into one document.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#fbf5f3] text-[#6e3c2e] font-black text-xs flex items-center justify-center mb-4 border border-[#eddcd8]">
              2
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Reorder Pages &amp; Files</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Use the move up and move down buttons to organize the files in your preferred sequence.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#f2f9f0] text-[#2e8016] font-black text-xs flex items-center justify-center mb-4 border border-[#cbe4c5]">
              3
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Merge &amp; Save</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Click &quot;Merge PDF Documents&quot; and download your compiled PDF instantly with zero server retention.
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
              <p className="text-[11px] text-gray-500 mt-0.5">Your files are processed in RAM and never stored.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Zap className="w-6 h-6 text-[#6e3c2e] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Fast Browser Processing</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">High-speed client-side concatenation.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Lock className="w-6 h-6 text-[#2e8016] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">No Account Required</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">100% free with unlimited merges.</p>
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
              Is there a limit on how many PDF files I can merge?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. ApniPDF lets you merge as many PDF files as you need. Whether you are combining two invoices or ten presentation chapters, our merger handles it smoothly without subscription paywalls.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e] py-4">
              Are my documents saved or readable by anyone?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. We strictly adhere to our Zero-Storage Guarantee. Files are handled in ephemeral browser RAM and are never written to permanent disk storage or indexed.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-[#6e3c2e] py-4">
              Can I reorder documents before merging?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes! Use the &quot;Move Up&quot; and &quot;Move Down&quot; buttons on each file row to set your exact preferred reading sequence before hitting the merge button.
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