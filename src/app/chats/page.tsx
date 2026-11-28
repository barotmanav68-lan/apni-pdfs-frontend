"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { chatService, httpService } from "@/services";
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
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Lock,
  Zap,
  Download,
  Upload,
  User,
  FileText,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Eye,
  RotateCcw,
  Smartphone,
} from "lucide-react";

function PrinterIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
      <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/>
      <rect width="12" height="8" x="6" y="14" rx="1"/>
    </svg>
  );
}

function InfoIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="16" x2="12" y2="12"/>
      <line x1="12" y1="8" x2="12.01" y2="8"/>
    </svg>
  );
}

const CHATS_JSON_LD = [
  buildWebApplicationSchema({
    name: "Convert WhatsApp & Chat Archives to PDF & HTML",
    description: "Transform exported WhatsApp and chat .zip or .txt archives into clean, readable transcripts with playable voice notes, photo galleries, and custom date filtering.",
    path: "/chats",
    category: "CommunicationApplication",
    features: [
      "Converts WhatsApp .zip archives and .txt files",
      "Playable voice notes (.opus, .ogg, .m4a)",
      "Embedded photo galleries and documents",
      "Custom date range filtering",
      "Interactive offline HTML transcript & PDF export",
      "Zero-Storage Guarantee - 100% private",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Chat Tools", path: "/chats" },
  ]),
  buildHowToSchema({
    name: "How to Convert WhatsApp Chat Archive to PDF & HTML",
    description: "Convert your exported chat history in 3 simple steps.",
    steps: [
      { name: "Export Chat from WhatsApp", text: "Open chat on WhatsApp, tap More > Export Chat and choose Attach Media." },
      { name: "Upload Archive & Configure", text: "Upload the resulting .zip or .txt file and set title, participant name, or date range." },
      { name: "Download Transcript", text: "Click Convert Chat Archive to generate and download your interactive transcript or save as PDF." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Are my personal chats and private messages stored on your servers?",
      answer: "Never. Under our strict Zero-Storage Guarantee, your chat archives are processed in temporary in-memory sessions solely to build your transcript and are immediately deleted. We never store, read, or share your messages.",
    },
    {
      question: "Will audio voice notes and photos work in the exported transcript?",
      answer: "Yes! If you choose 'Attach Media' when exporting from WhatsApp, all photos, voice notes (.opus, .m4a, .ogg), and documents are embedded directly into a self-contained offline HTML file that plays voice notes in any browser.",
    },
    {
      question: "Can I filter messages by specific dates?",
      answer: "Yes. Use the Start Date and End Date filters to extract only messages sent within that timeframe. Leaving both fields empty converts the entire chat history.",
    },
    {
      question: "How do I save the transcript as a PDF?",
      answer: "Once converted, click 'Print / Save as PDF'. This opens the transcript and launches your browser's native print dialog where you can select 'Save as PDF' with custom margins and backgrounds.",
    },
  ]),
];

export default function ChatsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [chatTitle, setChatTitle] = useState("Chat Archive");
  const [myName, setMyName] = useState("");
  const [outputFilename, setOutputFilename] = useState("chat");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [isConverting, setIsConverting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [conversionResult, setConversionResult] = useState<{
    htmlUrl?: string | null;
    htmlContent?: string;
    totalMessages: number;
    filteredMessages: number;
    mediaFiles?: number;
    downloadFilename: string;
  } | null>(null);

  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (selectedFile: File) => {
    setFile(selectedFile);
    setConversionResult(null);
    setErrorMessage(null);

    // Auto-populate title and export filename from file name if default
    const cleanBaseName = selectedFile.name
      .replace(/\.[^/.]+$/, "")
      .replace(/^WhatsApp Chat - /i, "")
      .replace(/^_chat$/i, "Chat Archive")
      .trim();

    if (cleanBaseName && (chatTitle === "Chat Archive" || !chatTitle)) {
      setChatTitle(cleanBaseName);
    }
    if (cleanBaseName && (outputFilename === "chat" || !outputFilename)) {
      const sanitized = cleanBaseName.toLowerCase().replace(/[^a-z0-9_-]/g, "_").slice(0, 30);
      setOutputFilename(sanitized || "chat_transcript");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setErrorMessage("Please select a WhatsApp .zip archive or .txt export to continue.");
      return;
    }

    setIsConverting(true);
    setErrorMessage(null);
    setConversionResult(null);

    try {
      const res = await chatService.convert({
        file,
        title: chatTitle.trim() || "WhatsApp Chat",
        myName: myName.trim() || undefined,
        outputFilename: outputFilename.trim() || "chat",
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });

      if (res.status === "success" && res.data) {
        setConversionResult({
          htmlUrl: res.data.html_url,
          htmlContent: res.data.html_content,
          totalMessages: res.data.total_messages,
          filteredMessages: res.data.filtered_messages,
          mediaFiles: res.data.media_files || 0,
          downloadFilename: res.data.download_filename || `${outputFilename || "chat"}.html`,
        });
      } else {
        throw new Error(res.error || "Failed to process chat archive.");
      }
    } catch (err: any) {
      console.error("Chat conversion error:", err);
      setErrorMessage(
        err.message ||
          "Could not convert chat archive. Please ensure you uploaded a valid WhatsApp export .zip or .txt file."
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = () => {
    if (!conversionResult) return;
    if (conversionResult.htmlContent) {
      const blob = new Blob([conversionResult.htmlContent], { type: "text/html;charset=utf-8" });
      httpService.downloadBlob(blob, conversionResult.downloadFilename);
    } else if (conversionResult.htmlUrl) {
      window.open(conversionResult.htmlUrl, "_blank");
    }
  };

  const handlePrintPDF = () => {
    if (!conversionResult) return;
    if (conversionResult.htmlContent) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(conversionResult.htmlContent);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 600);
      }
    } else if (conversionResult.htmlUrl) {
      window.open(conversionResult.htmlUrl, "_blank");
    }
  };

  const resetAll = () => {
    setFile(null);
    setChatTitle("Chat Archive");
    setMyName("");
    setOutputFilename("chat");
    setStartDate("");
    setEndDate("");
    setConversionResult(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={CHATS_JSON_LD} />

      {/* Breadcrumb Navigation */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-6">
        <nav className="flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-emerald-700 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-emerald-700 font-bold">Chat Tools</span>
          <span>/</span>
          <span className="text-gray-900 font-semibold">WhatsApp to PDF &amp; HTML</span>
        </nav>
      </div>

      {/* Hero Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>100% Free &amp; Zero-Storage Chat Converter</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Convert <span className="text-[#2e8016] underline decoration-emerald-300 underline-offset-4">WhatsApp Chats</span> to PDF &amp; HTML
        </h1>

        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Transform exported WhatsApp <code className="bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded text-sm font-semibold">.zip</code> and <code className="bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded text-sm font-semibold">.txt</code> chats into beautiful, offline transcripts with playable voice notes, photo galleries, and custom date filtering.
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
            <span>Playable Voice Notes (.opus)</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Converter Card */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xl overflow-hidden p-6 sm:p-10 transition-all">
          <form onSubmit={handleConvert} className="space-y-8">
            {/* Upload Area */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2.5">
                1. Upload WhatsApp Chat Export (.zip or .txt)
              </label>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-all duration-200 ${
                  isDragging
                    ? "border-emerald-500 bg-emerald-50/50 scale-[1.01]"
                    : file
                    ? "border-emerald-300 bg-emerald-50/20"
                    : "border-gray-200 hover:border-emerald-400 hover:bg-gray-50/70"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".zip,.txt"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChange(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />

                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-emerald-100/70 text-emerald-700 flex items-center justify-center shadow-inner">
                  <Upload className="w-7 h-7" />
                </div>

                {file ? (
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full border border-emerald-200 text-xs font-bold text-emerald-800 shadow-2xs">
                      <FileText className="w-4 h-4 text-emerald-600" />
                      <span className="truncate max-w-[240px] sm:max-w-[340px]">{file.name}</span>
                      <span className="text-gray-400">•</span>
                      <span>{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                    </div>
                    <p className="text-xs text-gray-500 pt-1">
                      Click or drag a different file to change archive
                    </p>
                  </div>
                ) : (
                  <>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">
                      Upload Chat Archive (.zip or .txt)
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-md mx-auto">
                      Drag and drop your exported chat archive or browse from your device
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition-colors">
                      <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Select Export File</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Form Fields Grid */}
            <div className="space-y-6 pt-2">
              <div className="border-t border-gray-100 pt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 mb-4">
                  2. Transcript Configuration
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Chat Title */}
                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      Chat Title
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={chatTitle}
                        onChange={(e) => setChatTitle(e.target.value)}
                        placeholder="Chat Archive"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium placeholder:text-gray-400 shadow-2xs"
                      />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Displayed prominently at the top of your transcript.
                    </p>
                  </div>

                  {/* Participant Name */}
                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      Your Participant Name <span className="font-normal text-gray-500">(Optional)</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={myName}
                        onChange={(e) => setMyName(e.target.value)}
                        placeholder="e.g. Alex"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium placeholder:text-gray-400 shadow-2xs"
                      />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Aligns your messages to the right side like WhatsApp.
                    </p>
                  </div>
                </div>
              </div>

              {/* Output File Name and Date Range */}
              <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Export File Name */}
                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      Export File Name
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={outputFilename}
                        onChange={(e) => setOutputFilename(e.target.value)}
                        placeholder="chat"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium placeholder:text-gray-400 shadow-2xs pr-14"
                      />
                      <span className="absolute right-3 text-xs font-semibold text-gray-400 select-none">
                        .html
                      </span>
                    </div>
                  </div>

                  {/* Date Filter Controls */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold text-gray-800">
                        Date Filtering <span className="font-normal text-gray-500">(Optional)</span>
                      </label>
                      {(startDate || endDate) && (
                        <button
                          type="button"
                          onClick={() => {
                            setStartDate("");
                            setEndDate("");
                          }}
                          className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          Clear Dates
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="relative">
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          aria-label="Start Date"
                          className="w-full px-2.5 py-2 rounded-xl border border-gray-200 bg-white text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium shadow-2xs"
                        />
                      </div>
                      <div className="relative">
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          aria-label="End Date"
                          className="w-full px-2.5 py-2 rounded-xl border border-gray-200 bg-white text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium shadow-2xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-1.5 mt-3 text-xs text-gray-500 bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <InfoIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Tip:</strong> Leave the date range empty to convert the entire conversation history without filters.
                  </span>
                </div>
              </div>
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

            {/* Submit Action Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={!file || isConverting}
                className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-emerald-600/20 hover:shadow-xl hover:shadow-emerald-600/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isConverting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Processing &amp; Embedding Media...</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-4 h-4" />
                    <span>Convert Chat Archive</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Results Box */}
          {conversionResult && (
            <div className="mt-8 pt-8 border-t border-gray-100 animate-in fade-in duration-300">
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm mb-4">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span>Chat Successfully Converted!</span>
                </div>

                {/* Conversion Stats */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-white p-3 rounded-xl border border-emerald-100 text-center shadow-2xs">
                    <span className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                      Total
                    </span>
                    <strong className="text-base sm:text-lg font-black text-gray-900">
                      {conversionResult.totalMessages}
                    </strong>
                    <span className="block text-[10px] text-gray-400">messages</span>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-emerald-100 text-center shadow-2xs">
                    <span className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                      Exported
                    </span>
                    <strong className="text-base sm:text-lg font-black text-emerald-700">
                      {conversionResult.filteredMessages}
                    </strong>
                    <span className="block text-[10px] text-gray-400">in range</span>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-emerald-100 text-center shadow-2xs">
                    <span className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                      Media
                    </span>
                    <strong className="text-base sm:text-lg font-black text-blue-600">
                      {conversionResult.mediaFiles || 0}
                    </strong>
                    <span className="block text-[10px] text-gray-400">files</span>
                  </div>
                </div>

                {/* Download and Preview Action Buttons */}
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Transcript (.html)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPreviewModal(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-emerald-600" />
                    <span>Preview Chat</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintPDF}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-gray-800 border border-gray-200 hover:bg-gray-50 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                    title="Print or Save as PDF using browser print dialog"
                  >
                    <PrinterIcon className="w-4 h-4 text-emerald-600" />
                    <span>Print / Save as PDF</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Modal Preview */}
      {showPreviewModal && conversionResult?.htmlContent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 px-6 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-sm text-gray-900">{chatTitle} — Live Preview</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintPDF}
                  className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <PrinterIcon className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Save as PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="w-8 h-8 rounded-lg hover:bg-gray-200 flex items-center justify-center font-bold text-gray-600 cursor-pointer ml-1"
                >
                  ✕
                </button>
              </div>
            </div>
            <iframe
              srcDoc={conversionResult.htmlContent}
              title="Chat Transcript Preview"
              className="w-full flex-1 border-0"
              sandbox="allow-same-origin allow-scripts"
            />
          </div>
        </div>
      )}

      {/* How to Export WhatsApp Guide */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            How to Export Your Chat from WhatsApp
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Follow these 3 quick steps on your phone before uploading.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-black text-xs flex items-center justify-center mb-4 border border-emerald-100">
              1
            </span>
            <h3 className="text-sm font-bold text-gray-900 mb-1">Open Chat &amp; Tap More</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Open the WhatsApp conversation or group. Tap the 3 dots (Android) or the contact name header (iOS), then choose <strong>More &gt; Export Chat</strong>.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-black text-xs flex items-center justify-center mb-4 border border-emerald-100">
              2
            </span>
            <h3 className="text-sm font-bold text-gray-900 mb-1">Choose 'Attach Media'</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Select <strong>Attach Media</strong> if you want photos, documents, and playable voice notes included, or <strong>Without Media</strong> for text only.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-black text-xs flex items-center justify-center mb-4 border border-emerald-100">
              3
            </span>
            <h3 className="text-sm font-bold text-gray-900 mb-1">Upload &amp; Download</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Save the exported <code>.zip</code> file to your device or Google Drive, upload it above, and download your clean interactive transcript or PDF.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl mb-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-[#2e8016]" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <Accordion allowMultiple={false} className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-emerald-700">
              Are my personal chats and private messages stored on your servers?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Never. Under our strict Zero-Storage Guarantee, your chat archives are processed in temporary in-memory sessions solely to build your transcript and are immediately deleted. We never inspect, sell, or persist your messages.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-emerald-700">
              Will audio voice notes and photos work in the exported transcript?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Yes! If you choose 'Attach Media' when exporting from WhatsApp, all photos, voice notes (.opus, .m4a, .ogg), and documents are embedded directly into a self-contained offline HTML file that plays voice notes in any browser.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-emerald-700">
              Can I filter messages by specific dates?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Yes. Use the Start Date and End Date filters to extract only messages sent within that timeframe. Leaving both fields empty converts the entire chat history.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-4" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-emerald-700">
              How do I save the transcript as a PDF?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Once converted, click 'Print / Save as PDF'. This opens the transcript and launches your browser's native print dialog where you can select 'Save as PDF' with custom margins and backgrounds.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </main>
  );
}

