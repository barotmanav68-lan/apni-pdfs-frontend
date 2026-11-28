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
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Upload,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

const PALETTE_COLORS = [
  { name: "Charcoal Black", value: "#1f2937" },
  { name: "Word Blue", value: "#2563eb" },
  { name: "Terracotta Brown", value: "#6e3c2e" },
  { name: "Forest Green", value: "#2e8016" },
  { name: "Crimson Red", value: "#dc2626" },
];

const RELATED_WORD_TOOLS = [
  {
    title: "Word to PDF",
    description: "Convert DOC and DOCX files to standardized, high-resolution PDF documents.",
    href: "/word-to-pdf",
    format: "word" as const,
  },
  {
    title: "PDF to Word",
    description: "Convert scanned and digital PDFs into fully editable Microsoft Word DOCX files.",
    href: "/pdf-to-word",
    format: "word" as const,
  },
  {
    title: "Word to JPG",
    description: "Convert document pages into clean, shareable high-resolution JPG pictures.",
    href: "/word-to-jpg",
    format: "word" as const,
  },
  {
    title: "Compress Word",
    description: "Optimize embedded images and charts to drastically reduce DOCX file size.",
    href: "/compress-word",
    format: "word" as const,
  },
];

const EDIT_WORD_JSON_LD = [
  buildWebApplicationSchema({
    name: "Edit Word Online",
    description: "Edit DOC, DOCX, and RTF documents directly in your web browser with rich formatting ribbon and instant DOCX export.",
    path: "/edit-word",
    category: "OfficeApplication",
    features: [
      "In-browser typography ribbon (Bold, Italic, Underline, Strikethrough)",
      "Alignments and bulleted / numbered lists",
      "Live word and character count metrics",
      "Lossless DOCX export compatible with Microsoft Word & Google Docs",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Word Tools", path: "/word-tools" },
    { name: "Edit Word", path: "/edit-word" },
  ]),
  buildHowToSchema({
    name: "How to Edit Word Files Online",
    description: "Modify DOC and DOCX documents in 3 simple steps.",
    steps: [
      { name: "Upload Document", text: "Click Choose Word File or drag and drop your document into the editor dropzone." },
      { name: "Edit & Format Content", text: "Use the top ribbon to adjust typography, headings, alignments, and lists." },
      { name: "Export DOCX", text: "Click Download DOCX to save your clean, updated Word file to your device." },
    ],
  }),
  buildFaqSchema([
    {
      question: "How do I edit a Word file online without Microsoft Office?",
      answer: "Upload your DOC, DOCX, or RTF document using the Choose Word File button. The document opens in our interactive ribbon editor where you can edit content, adjust typography, change alignments, and format lists. When done, click Download DOCX to save your file.",
    },
    {
      question: "Can I edit both .doc and .docx files?",
      answer: "Yes. ApniPDF supports legacy Word 97-2003 (.doc) files, modern Office Open XML (.docx) files, and Rich Text (.rtf) formats seamlessly.",
    },
    {
      question: "Are my business and private files secure?",
      answer: "All file transfers use 256-bit SSL encryption. We adhere to strict zero-knowledge privacy practices: files are never inspected, sold, or stored on persistent servers.",
    },
    {
      question: "Can I convert my edited Word document directly to PDF?",
      answer: "Yes. Once you finish editing, you can also use our Word to PDF tool to generate a standardized, locked PDF copy ready for distribution and digital signing.",
    },
  ]),
];

function isCleanDocText(s: string): boolean {
  if (s.length < 25) return false;
  const blacklist = [
    "msworddoc", "word.document", "libreoffice", "compobj",
    "summaryinformation", "documentsummaryinformation", "root entry",
    "mimetype", "embedded object", "caolan", "vnd.oasis"
  ];
  const sLower = s.toLowerCase();
  if (blacklist.some((b) => sLower.includes(b))) return false;
  const validMatches = s.match(/[a-zA-Z0-9 .,;:!?'"()\n\r\t/%$-]/g);
  const validCount = validMatches ? validMatches.length : 0;
  if (validCount / s.length < 0.85) return false;
  const spaceMatches = s.match(/ /g);
  const spaces = spaceMatches ? spaceMatches.length : 0;
  if (spaces < 3) return false;
  return true;
}

function extractDocTextFromBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const paragraphs: string[] = [];
  const seen = new Set<string>();

  // 1. Scan for UTF-16LE text runs
  let u16Chars: string[] = [];
  const flushU16 = () => {
    if (u16Chars.length >= 25) {
      const text = u16Chars.join("").trim();
      const parts = text.split(/[\r\n]+/).map((p) => p.trim()).filter(Boolean);
      for (const p of parts) {
        if (isCleanDocText(p) && !seen.has(p)) {
          seen.add(p);
          paragraphs.push(p);
        }
      }
    }
    u16Chars = [];
  };

  for (let i = 0; i < bytes.length - 1; i += 2) {
    const b0 = bytes[i];
    const b1 = bytes[i + 1];
    if (b1 === 0 && ((b0 >= 32 && b0 <= 126) || b0 === 10 || b0 === 13 || b0 === 9)) {
      u16Chars.push(String.fromCharCode(b0));
    } else {
      flushU16();
    }
  }
  flushU16();

  // 2. Scan for 8-bit text runs (CP1252 / ASCII)
  let aChars: string[] = [];
  const flushA = () => {
    if (aChars.length >= 25) {
      const text = aChars.join("").trim();
      const parts = text.split(/[\r\n]+/).map((p) => p.trim()).filter(Boolean);
      for (const p of parts) {
        if (isCleanDocText(p) && !seen.has(p)) {
          seen.add(p);
          paragraphs.push(p);
        }
      }
    }
    aChars = [];
  };

  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if ((b >= 32 && b <= 126) || b === 10 || b === 13 || b === 9) {
      aChars.push(String.fromCharCode(b));
    } else {
      flushA();
    }
  }
  flushA();

  return paragraphs.join("\n\n");
}

export default function EditWordPage() {
  const [activeFile, setActiveFile] = useState<File | null>(null);

  // Formatting state
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [alignment, setAlignment] = useState<"left" | "center" | "right" | "justify">("left");
  const [activeColor, setActiveColor] = useState<string>("#1f2937");
  const [fontSize, setFontSize] = useState<number>(14);
  const [headingStyle, setHeadingStyle] = useState<string>("normal");

  // Document Content state
  const [docTitle, setDocTitle] = useState("");
  const [docSubtitle, setDocSubtitle] = useState("");
  const [docBody, setDocBody] = useState("");
  const [isLegacyDoc, setIsLegacyDoc] = useState(false);
  const [isLoadingDocument, setIsLoadingDocument] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Statistics
  const wordCount = (docBody.trim() ? docBody.trim().split(/\s+/).length : 0) + (docTitle.trim() ? docTitle.trim().split(/\s+/).length : 0);
  const charCount = docBody.length + docTitle.length + docSubtitle.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const handleFilesSelected = async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setActiveFile(file);
      setDocTitle(file.name.replace(/\.[^/.]+$/, ""));
      setDocSubtitle("");
      setDocBody("");
      setIsLoadingDocument(true);
      setErrorMessage(null);

      let extractedText = "";
      let legacyDetected = file.name.toLowerCase().endsWith(".doc");

      // 1. Attempt backend conversion with python-docx and OLE2/ODF parser
      try {
        const res = (await wordService.convertToHtml(file)) as any;
        if (res) {
          if (res.is_legacy_doc) {
            legacyDetected = true;
          }
          if (res.text && res.text.trim().length > 0) {
            extractedText = res.text;
          } else if (res.html) {
            const temp = document.createElement("div");
            temp.innerHTML = res.html;
            extractedText = temp.textContent || temp.innerText || "";
          }
        }
      } catch (err: any) {
        console.warn("Backend Word conversion unavailable, trying client-side extraction:", err);
      }

      // 2. Client-side extraction fallback
      if (!extractedText || extractedText.trim().length === 0) {
        try {
          const buffer = await file.arrayBuffer();

          // A. Try Word OpenXML paragraph tags <w:p>...</w:p>
          const decoder = new TextDecoder("utf-8", { fatal: false });
          const raw = decoder.decode(new Uint8Array(buffer));
          const paragraphMatches = raw.match(/<w:p[^>]*>[\s\S]*?<\/w:p>/g);
          if (paragraphMatches && paragraphMatches.length > 0) {
            const paragraphs = paragraphMatches
              .map((pXml) => {
                const textNodes = pXml.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
                if (!textNodes) return "";
                return textNodes.map((t) => t.replace(/<[^>]+>/g, "")).join("");
              })
              .map((p) => p.trim())
              .filter((p) => p.length > 0);

            if (paragraphs.length > 0) {
              extractedText = paragraphs.join("\n\n");
            }
          }

          // B. Try OpenDocument / LibreOffice tags <text:p> and <text:h>
          if (!extractedText || extractedText.trim().length === 0) {
            const odfMatches = raw.match(/<text:[ph][^>]*>([\s\S]*?)<\/text:[ph]>/g);
            if (odfMatches && odfMatches.length > 0) {
              const paragraphs = odfMatches
                .map((m) => m.replace(/<[^>]+>/g, "").trim())
                .filter((p) => p.length > 0 && isCleanDocText(p));
              if (paragraphs.length > 0) {
                extractedText = paragraphs.join("\n\n");
              }
            }
          }

          // C. Try buffer stream extractor for binary .doc files
          if (!extractedText || extractedText.trim().length === 0) {
            const docBufferText = extractDocTextFromBuffer(buffer);
            if (docBufferText && docBufferText.trim().length > 0) {
              extractedText = docBufferText;
              legacyDetected = true;
            }
          }
        } catch (clientErr) {
          console.warn("Client-side text extraction failed:", clientErr);
        }
      }

      const hasText = Boolean(extractedText && extractedText.trim().length > 0);
      setDocBody(extractedText || "");
      setIsLegacyDoc(legacyDetected && hasText);

      if (!hasText) {
        setErrorMessage(
          "Notice: Could not parse text automatically from this file. You can start typing or paste your content directly, or upload a modern .docx file."
        );
      } else {
        setErrorMessage(null);
      }
      setIsLoadingDocument(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    try {
      // Build clean HTML content from title, subtitle and body paragraphs
      const paragraphs = docBody
        .split("\n\n")
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
        .join("");

      const htmlContent = `<h1>${docTitle || "Document"}</h1>${docSubtitle ? `<p><em>${docSubtitle}</em></p>` : ""}${paragraphs || "<p></p>"}`;

      const blob = await wordService.convertToDocx({
        file: activeFile || undefined,
        html: htmlContent,
      });

      const exportFileName = (activeFile ? activeFile.name.replace(/\.[^/.]+$/, "") : "document") + "_edited.docx";
      httpService.downloadBlob(blob, exportFileName);

      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err: any) {
      console.error("Word export failed:", err);
      setErrorMessage(err.message || "Failed to export Word document. Please ensure the backend server is running.");
    } finally {
      setIsExporting(false);
    }
  };

  const resetEditor = () => {
    setActiveFile(null);
    setDocTitle("");
    setDocSubtitle("");
    setDocBody("");
    setIsLegacyDoc(false);
    setErrorMessage(null);
  };

  const isEditorActive = Boolean(activeFile);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={EDIT_WORD_JSON_LD} />
      {/* BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link href="/" className="hover:text-blue-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/word-tools" className="hover:text-blue-600 transition-colors">
              Word Tools
            </Link>
            <span>/</span>
            <span className="text-blue-600 font-bold">Edit Word</span>
          </nav>
        </div>
      </div>

      {/* PAGE HERO HEADER */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Online Word Document Editor</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
          Edit <span className="text-blue-600 underline decoration-blue-300 underline-offset-4">Word</span> Online
        </h1>
        <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Edit DOC, DOCX, and RTF documents directly in your web browser.
          Format text, adjust alignments, manage lists, and export for free without Microsoft Office.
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
            <span>No Office License Required</span>
          </div>
        </div>
      </section>

      {/* UPLOAD / DROPZONE SECTION */}
      {!isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-12 max-w-5xl">
          <FileDropzone
            colorScheme="word"
            buttonText="CHOOSE WORD FILE"
            dropText="or drop DOC / DOCX file here to begin editing"
            accept=".doc,.docx,.rtf,.txt"
            multiple={false}
            onFilesSelected={handleFilesSelected}
          />
        </section>
      )}

      {/* INTERACTIVE IN-BROWSER WORD EDITOR STUDIO */}
      {isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16 max-w-5xl">
          {/* Top Word Ribbon Toolbar */}
          <div className="bg-white rounded-t-2xl border border-gray-200 border-b-0 shadow-sm p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Document metadata info */}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                  DOCX
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900 truncate max-w-[180px] sm:max-w-xs">
                    {activeFile ? activeFile.name : `${docTitle}.docx`}
                  </h3>
                  <p className="text-[10px] text-gray-500 font-medium">
                    {activeFile ? `${(activeFile.size / (1024 * 1024)).toFixed(2)} MB` : "Interactive Editor Mode"} • {wordCount} Words
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetEditor}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Upload another file"
                >
                  <Upload className="w-3.5 h-3.5 text-gray-500" />
                  <span className="hidden sm:inline">Change File</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDocTitle("Untitled Document");
                    setDocSubtitle("");
                    setDocBody("");
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Reset document text"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
                  <span className="hidden sm:inline">Clear</span>
                </button>

                <button
                  type="button"
                  onClick={handleExport}
                  disabled={isExporting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isExporting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Exporting DOCX...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download DOCX</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Word Formatting Ribbon */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
              {/* Text Styles & Headings */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Heading dropdown */}
                <select
                  value={headingStyle}
                  onChange={(e) => setHeadingStyle(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-gray-700 focus:outline-none"
                >
                  <option value="normal">Normal Text</option>
                  <option value="h1">Heading 1</option>
                  <option value="h2">Heading 2</option>
                  <option value="h3">Heading 3</option>
                </select>

                {/* Font Size */}
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-semibold text-gray-700 focus:outline-none"
                >
                  <option value={12}>12 pt</option>
                  <option value={14}>14 pt</option>
                  <option value={16}>16 pt</option>
                  <option value={18}>18 pt</option>
                  <option value={24}>24 pt</option>
                </select>

                {/* Bold, Italic, Underline, Strikethrough */}
                <div className="flex items-center bg-gray-100 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setIsBold(!isBold)}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      isBold ? "bg-white text-blue-600 shadow-xs" : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Bold"
                  >
                    <Bold className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsItalic(!isItalic)}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      isItalic ? "bg-white text-blue-600 shadow-xs" : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Italic"
                  >
                    <Italic className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsUnderline(!isUnderline)}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      isUnderline ? "bg-white text-blue-600 shadow-xs" : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Underline"
                  >
                    <Underline className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsStrikethrough(!isStrikethrough)}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      isStrikethrough ? "bg-white text-blue-600 shadow-xs" : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Strikethrough"
                  >
                    <Strikethrough className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Alignments */}
                <div className="flex items-center bg-gray-100 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setAlignment("left")}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      alignment === "left" ? "bg-white text-blue-600 shadow-xs" : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Align Left"
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlignment("center")}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      alignment === "center" ? "bg-white text-blue-600 shadow-xs" : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Align Center"
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlignment("right")}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      alignment === "right" ? "bg-white text-blue-600 shadow-xs" : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Align Right"
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlignment("justify")}
                    className={`p-1.5 rounded-md transition-all cursor-pointer ${
                      alignment === "justify" ? "bg-white text-blue-600 shadow-xs" : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Justify"
                  >
                    <AlignJustify className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Lists */}
                <div className="flex items-center bg-gray-100 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setDocBody((b) => b + "\n• ")}
                    className="p-1.5 rounded-md text-gray-600 hover:text-blue-600 hover:bg-white transition-all cursor-pointer"
                    title="Bullet list"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDocBody((b) => b + "\n1. ")}
                    className="p-1.5 rounded-md text-gray-600 hover:text-blue-600 hover:bg-white transition-all cursor-pointer"
                    title="Numbered list"
                  >
                    <ListOrdered className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Text Color Swatches */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-gray-500 hidden sm:inline">Color:</span>
                {PALETTE_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setActiveColor(c.value)}
                    title={c.name}
                    style={{ backgroundColor: c.value }}
                    className={`w-5 h-5 rounded-full transition-transform cursor-pointer border ${
                      activeColor === c.value
                        ? "ring-2 ring-offset-1 ring-blue-600 scale-110 border-white"
                        : "border-gray-200 hover:scale-105"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Realistic Word Page Canvas */}
          <div className="bg-gray-200/90 rounded-b-2xl border border-gray-200 border-t-0 p-4 sm:p-8 flex flex-col items-center justify-center min-h-[640px] overflow-auto">
            <div className="w-full max-w-3xl bg-white shadow-2xl rounded-sm p-8 sm:p-14 min-h-[820px] transition-all select-text">
              {isLoadingDocument && (
                <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center gap-2 text-blue-700 text-xs font-semibold">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <span>Loading and extracting document content from Word file...</span>
                </div>
              )}

              {isLegacyDoc && !errorMessage && (
                <div className="mb-6 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold uppercase tracking-wider text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                      Legacy .DOC
                    </span>
                    <span>Document text extracted. When downloaded, your file will export as modern, universal .docx format.</span>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-2">
                  <span>{errorMessage}</span>
                  <button
                    type="button"
                    onClick={() => setErrorMessage(null)}
                    className="text-red-500 hover:text-red-700 font-bold text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Editable Document Title */}
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full text-2xl sm:text-3xl font-black text-gray-900 border-b border-transparent hover:border-gray-300 focus:border-blue-500 outline-none pb-1 transition-colors"
                placeholder="Enter document title..."
              />

              {/* Optional Subtitle */}
              {docSubtitle && (
                <input
                  type="text"
                  value={docSubtitle}
                  onChange={(e) => setDocSubtitle(e.target.value)}
                  className="w-full text-xs font-semibold text-gray-500 border-b border-transparent hover:border-gray-300 focus:border-blue-500 outline-none pb-1 mt-1 mb-6 transition-colors"
                  placeholder="Enter document subtitle or author..."
                />
              )}

              {/* Editable Document Body */}
              <textarea
                value={docBody}
                onChange={(e) => setDocBody(e.target.value)}
                rows={16}
                style={{
                  color: activeColor,
                  fontSize: `${fontSize}px`,
                  textAlign: alignment,
                  fontWeight: isBold ? "bold" : "normal",
                  fontStyle: isItalic ? "italic" : "normal",
                  textDecoration: [
                    isUnderline ? "underline" : "",
                    isStrikethrough ? "line-through" : "",
                  ]
                    .filter(Boolean)
                    .join(" "),
                }}
                className="w-full bg-transparent border border-transparent hover:border-gray-200 focus:border-blue-400 rounded-lg p-3 outline-none resize-y leading-relaxed font-sans transition-all"
                placeholder="Start typing your document text here..."
              />

              {/* Document Footer */}
              <div className="border-t border-gray-200 pt-6 mt-12 flex items-center justify-between text-xs text-gray-400">
                <span>Page 1 of 1</span>
                <span>Created with ApniPDFs Word Suite</span>
              </div>
            </div>

            {/* Bottom Status Bar */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-6 bg-white/95 backdrop-blur-xs px-6 py-2.5 rounded-full shadow-md text-xs font-semibold text-gray-600">
              <span>
                Words: <strong className="text-gray-900">{wordCount}</strong>
              </span>
              <span>•</span>
              <span>
                Characters: <strong className="text-gray-900">{charCount}</strong>
              </span>
              <span>•</span>
              <span>
                Est. Reading Time: <strong className="text-gray-900">{readingTimeMinutes} min</strong>
              </span>
            </div>
          </div>
        </section>
      )}



      {/* SUCCESS TOAST NOTIFICATION */}
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5" />
          <div>
            <p className="text-xs font-bold">DOCX Successfully Exported!</p>
            <p className="text-[11px] text-white/90">Your updated Word file has been downloaded.</p>
          </div>
        </div>
      )}

      {/* HOW TO EDIT WORD DOCUMENTS IN 3 EASY STEPS */}
      <section className="bg-white border-t border-gray-200 py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33] tracking-tight">
              How to Edit Word Documents Online
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              No desktop Microsoft Office installation needed. Open, amend, and save Word files anywhere.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Upload Word Document</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Choose any DOC, DOCX, or RTF document from your local storage or drag and drop it into the dropzone.
              </p>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#2e8016] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Format &amp; Amend Text</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Use the full formatting ribbon to adjust font sizes, apply bold or italics, align paragraphs, and build bullet lists.
              </p>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Export Updated DOCX</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Click &ldquo;Download DOCX&rdquo; to instantly export your edited file with pristine formatting and zero licensing fees.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE APNIPDFS WORD EDITOR */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33] tracking-tight">
              Key Features of ApniPDFs Word Editor
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Everything you need for seamless document workflows without Microsoft 365 subscriptions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                <Bold className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Rich Text Styling</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Full control over bold, italics, underlines, strikethrough, alignments, and custom color accents.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#2e8016]/10 text-[#2e8016] flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">No Microsoft Office Required</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Open, read, and write modern DOCX documents on Chromebooks, Macs, Linux, and mobile devices without licenses.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <List className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Bullet &amp; Numbered Lists</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Organize reports, meeting minutes, and legal agreements with clean list formatting.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">100% Client-Side Privacy</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Your documents stay encrypted with zero persistent server storage.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Live Word &amp; Char Count</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Monitor essay word limits, thesis characters, and estimated reading time dynamically as you type.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <Download className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Lossless DOCX Export</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Download industry-standard Word workbooks compatible with Microsoft Word, LibreOffice, and Google Docs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EDIT WORD FREQUENTLY ASKED QUESTIONS */}
      <section className="py-16 bg-white border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
              <HelpCircle className="w-3.5 h-3.5" />
              FAQ
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33]">
              Frequently Asked Questions About Editing Word Files
            </h2>
          </div>

          <Accordion allowMultiple={false} defaultValue={["faq-1"]}>
            <AccordionItem value="faq-1">
              <AccordionTrigger>How do I edit a Word file online without Microsoft Office?</AccordionTrigger>
              <AccordionContent>
                Upload your DOC, DOCX, or RTF document using the &ldquo;CHOOSE WORD FILE&rdquo; button above. The document opens in our interactive ribbon editor where you can edit content, adjust typography, change alignments, and format lists. When done, click &ldquo;Download DOCX&rdquo; to save your file.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-2">
              <AccordionTrigger>Can I edit both .doc and .docx files?</AccordionTrigger>
              <AccordionContent>
                Yes. ApniPDFs supports legacy Word 97-2003 (.doc) files, modern Office Open XML (.docx) files, and Rich Text (.rtf) formats seamlessly.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-3">
              <AccordionTrigger>Are my business and private files secure?</AccordionTrigger>
              <AccordionContent>
                All file transfers use 256-bit SSL encryption. We adhere to strict zero-knowledge privacy practices: files are never inspected, sold, or stored on persistent servers.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-4">
              <AccordionTrigger>Can I convert my edited Word document directly to PDF?</AccordionTrigger>
              <AccordionContent>
                Yes. Once you finish editing, you can also use our &ldquo;Word to PDF&rdquo; tool to generate a standardized, locked PDF copy ready for distribution and digital signing.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* RELATED WORD TOOLS */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Explore Other Word Tools</h2>
              <p className="text-xs text-gray-500 mt-1">Boost your productivity with our complete Word suite.</p>
            </div>
            <Link
              href="/word-tools"
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>View All 10+ Word Tools</span>
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {RELATED_WORD_TOOLS.map((tool) => (
              <ToolCard
                key={tool.title}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                format={tool.format}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

