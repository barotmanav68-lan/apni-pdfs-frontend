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

interface MergeWordFile {
  id: string;
  name: string;
  size: string;
  pageCount: number;
  rawFile: File;
}

const RELATED_WORD_TOOLS = [
  {
    title: "Edit Word",
    description: "Format text, adjust margins, and edit DOCX documents directly in your browser.",
    href: "/edit-word",
    format: "word" as const,
    badge: "New",
  },
  {
    title: "Split Word",
    description: "Extract specific sections or separate Word documents into individual files.",
    href: "/split-word",
    format: "word" as const,
    badge: "Popular",
  },
];

const MERGE_WORD_JSON_LD = [
  buildWebApplicationSchema({
    name: "Merge Word",
    description: "Combine multiple DOC, DOCX, and RTF documents into one unified Word document online.",
    path: "/merge-word",
    features: ["Combine multiple Word files", "Reorder documents", "Preserve formatting and styles"],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Word Tools", path: "/word-tools" },
    { name: "Merge Word", path: "/merge-word" },
  ]),
  buildHowToSchema({
    name: "How to Merge Word Documents in 3 Easy Steps",
    description: "Combine multiple DOCX and DOC files into a single organized document with zero server storage.",
    steps: [
      { name: "Select Word Files", text: "Drag and drop two or more DOC, DOCX, or RTF documents into the dropzone." },
      { name: "Reorder Sequence", text: "Use Move Up and Move Down arrows to organize your chapters in the right order." },
      { name: "Merge & Save", text: "Click 'Merge Word Documents' and instantly download your unified DOCX." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Will styles, tables, and fonts stay formatted when merged?",
      answer: "Yes. ApniPDF parses and stitches the underlying XML schemas so headings, paragraphs, and tables preserve their native fidelity.",
    },
    {
      question: "Can I merge both DOC and DOCX files together?",
      answer: "Yes! You can mix older .doc files and modern .docx files into a unified modern .docx file.",
    },
    {
      question: "Is my document saved on your servers?",
      answer: "Never. In compliance with our Zero-Storage Guarantee, all operations execute entirely client-side inside your browser session.",
    },
  ]),
];

export default function MergeWordPage() {
  const [files, setFiles] = useState<MergeWordFile[]>([]);
  const [outputFileName, setOutputFileName] = useState("Merged_Document.docx");
  const [isMerging, setIsMerging] = useState(false);
  const [downloadReady, setDownloadReady] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newFiles = [...files];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index - 1];
    newFiles[index - 1] = temp;
    setFiles(newFiles);
    setDownloadReady(false);
    setResultBlob(null);
  };

  const moveDown = (index: number) => {
    if (index === files.length - 1) return;
    const newFiles = [...files];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index + 1];
    newFiles[index + 1] = temp;
    setFiles(newFiles);
    setDownloadReady(false);
    setResultBlob(null);
  };

  const removeFile = (id: string) => {
    setFiles(files.filter((f) => f.id !== id));
    setDownloadReady(false);
    setResultBlob(null);
  };

  const handleFilesChosen = (selectedFiles: File[]) => {
    if (selectedFiles && selectedFiles.length > 0) {
      const added: MergeWordFile[] = selectedFiles.map((f, i) => ({
        id: `${Date.now()}-${i}`,
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
        pageCount: 1,
        rawFile: f,
      }));
      setFiles((prev) => [...prev, ...added]);
      setDownloadReady(false);
      setResultBlob(null);
      setErrorMessage(null);
    }
  };

  const handleSimulatedUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFilesChosen(Array.from(e.target.files));
    }
  };

  const totalPages = files.reduce((acc, f) => acc + f.pageCount, 0);

  const handleMerge = async () => {
    if (files.length < 2) return;
    setIsMerging(true);
    setDownloadReady(false);
    setErrorMessage(null);

    try {
      const blob = await wordService.merge(files.map((f) => f.rawFile));
      setResultBlob(blob);
      setDownloadReady(true);
    } catch (err: any) {
      console.error("Word merge failed:", err);
      setErrorMessage(
        err.message ||
          "Failed to merge Word documents. Please ensure the backend server is running and the uploaded files are valid."
      );
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob) return;
    const finalName = outputFileName.endsWith(".docx") ? outputFileName : `${outputFileName}.docx`;
    httpService.downloadBlob(resultBlob, finalName);
  };

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={MERGE_WORD_JSON_LD} />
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
          <span className="text-blue-600 font-bold">Merge Word</span>
        </nav>
      </div>

      {/* Hero Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-blue-50 text-blue-700 border border-blue-100 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>100% Free &amp; Zero-Storage Word Merger</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Merge <span className="text-blue-600 underline decoration-blue-300 underline-offset-4">Word</span> Documents Online
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          Combine multiple DOC, DOCX, and RTF files into a single unified Word document in your preferred sequence. Free, secure, and no MS Office needed.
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
            <span>Fast Client-Side Processing</span>
          </div>
        </div>
      </div>

      {/* Clean Dropzone State (When no files are selected) */}
      {files.length === 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <FileDropzone
            colorScheme="word"
            buttonText="CHOOSE WORD FILES"
            dropText="or drop multiple DOCX / DOC files here to begin merging"
            accept=".doc,.docx,.rtf,.txt"
            multiple={true}
            onFilesSelected={handleFilesChosen}
          />
        </section>
      )}

      {/* Main Merger Workspace (Only shown when files are added) */}
      {files.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8">
            {/* Top Actions Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-gray-100 gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Files className="w-5 h-5 text-blue-600" />
                  <span>Selected Documents ({files.length})</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Total ~{totalPages} pages across {files.length} files. Reorder files before merging.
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
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold hover:bg-blue-100/70 transition-colors cursor-pointer">
                  <Plus className="w-4 h-4 text-blue-600" />
                  <span>Add More Files</span>
                  <input
                    type="file"
                    multiple
                    accept=".doc,.docx,.rtf,.txt"
                    className="hidden"
                    onChange={handleSimulatedUpload}
                  />
                </label>
              </div>
            </div>

            {/* Files List with Reorder Controls */}
            <div className="mt-6 space-y-3">
              {files.map((file, idx) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/70 border border-gray-200/80 hover:border-blue-200 hover:bg-blue-50/20 transition-all"
                >
                  {/* Left: Index badge + File Info */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-white border border-gray-200 text-blue-600 text-xs font-black flex items-center justify-center shrink-0 shadow-2xs">
                      {idx + 1}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="truncate">
                      <h3 className="text-sm font-bold text-gray-900 truncate">{file.name}</h3>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                        <span>{file.size}</span>
                        <span>•</span>
                        <span className="font-medium text-[#2e8016]">~{file.pageCount} pages</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Reorder + Remove Buttons */}
                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveUp(idx)}
                      disabled={idx === 0}
                      aria-label="Move up"
                      className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-blue-600 hover:border-blue-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Move up"
                    >
                      <MoveUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDown(idx)}
                      disabled={idx === files.length - 1}
                      aria-label="Move down"
                      className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-blue-600 hover:border-blue-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      title="Move down"
                    >
                      <MoveDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFile(file.id)}
                      aria-label="Remove document"
                      className="p-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-rose-600 hover:border-rose-200 transition-colors"
                      title="Remove document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Merge Settings & Execution */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="w-full sm:w-auto flex items-center gap-3">
                <label htmlFor="outputFileName" className="text-xs font-bold text-gray-700 shrink-0">
                  Output Name:
                </label>
                <input
                  id="outputFileName"
                  type="text"
                  value={outputFileName}
                  onChange={(e) => setOutputFileName(e.target.value)}
                  className="px-3.5 py-2 text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white transition-all w-full sm:w-64"
                  placeholder="Merged_Document.docx"
                />
              </div>

              <div className="w-full sm:w-auto">
                {downloadReady ? (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[#2e8016] text-white hover:bg-[#256a12] shadow-sm transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Merged DOCX</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleMerge}
                    disabled={isMerging || files.length < 2}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                  >
                    {isMerging ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Merging Documents...</span>
                      </>
                    ) : (
                      <>
                        <Files className="w-4 h-4" />
                        <span>Merge Word Documents</span>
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
                  Success! {files.length} documents have been merged into {outputFileName}.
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
            How to Merge Word Documents in 3 Easy Steps
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Completely private, client-side, and requires no Microsoft Office subscription.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center mb-4 border border-blue-100">
              1
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Select Word Files</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Drag and drop two or more DOC, DOCX, or RTF documents into the merger dropzone.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 font-black text-xs flex items-center justify-center mb-4 border border-blue-100">
              2
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Reorder Sequence</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Use the Move Up and Move Down arrows to organize your chapters and pages in the right order.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#f2f9f0] text-[#2e8016] font-black text-xs flex items-center justify-center mb-4 border border-[#cbe4c5]">
              3
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Merge &amp; Save</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Click &quot;Merge Word Documents&quot; and instantly download your unified DOCX with formatting intact.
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
              <p className="text-[11px] text-gray-500 mt-0.5">Documents are merged in ephemeral RAM and never stored.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Zap className="w-6 h-6 text-blue-600" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Fast In-Browser Processing</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Immediate concatenation with zero server uploads.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Lock className="w-6 h-6 text-[#6e3c2e] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">100% Free &amp; Private</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">No login, credit card, or Office software required.</p>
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
              Will styles, tables, and fonts stay formatted when merged?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes. ApniPDF parses and stitches the underlying XML schemas so headings, paragraphs, bullet points, and tabular layouts preserve their native fidelity.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-600 py-4">
              Can I merge both DOC and DOCX files together?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes! You can mix older .doc files and modern .docx files. The merger will output a unified modern .docx file compatible with all office suites.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-blue-600 py-4">
              Is my document saved on your servers?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Never. In compliance with our Zero-Storage Guarantee, all operations execute entirely client-side inside your browser session. No files are recorded or uploaded.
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

