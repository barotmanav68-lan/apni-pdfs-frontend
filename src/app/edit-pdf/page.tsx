"use client";

import React, { useState, useRef } from "react";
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
  Type,
  Highlighter,
  Square,
  Circle,
  Eraser,
  MousePointer,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Upload,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Bold,
  Italic,
  Underline,
  ImageIcon,
  FileText,
} from "lucide-react";

type EditorTool = "select" | "text" | "highlight" | "rectangle" | "circle" | "image" | "eraser";

interface TextAnnotation {
  id: string;
  type: "text";
  x: number;
  y: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  color: string;
  page: number;
}

interface ImageAnnotation {
  id: string;
  type: "image";
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  page: number;
}

interface ShapeAnnotation {
  id: string;
  type: "rectangle" | "circle";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  page: number;
}

interface HighlightAnnotation {
  id: string;
  type: "highlight";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  page: number;
}

type Annotation = TextAnnotation | ImageAnnotation | ShapeAnnotation | HighlightAnnotation;

const PALETTE_COLORS = [
  { name: "Black", value: "#1f2937" },
  { name: "Terracotta Brown", value: "#6e3c2e" },
  { name: "Forest Green", value: "#2e8016" },
  { name: "Royal Blue", value: "#2563eb" },
  { name: "Crimson Red", value: "#dc2626" },
  { name: "Highlight Yellow", value: "#eab308" },
];

const FONT_FAMILIES = [
  { name: "Sans-Serif (Arial)", value: "Arial, sans-serif" },
  { name: "Serif (Times)", value: "'Times New Roman', serif" },
  { name: "Monospace (Courier)", value: "'Courier New', monospace" },
  { name: "Georgia", value: "Georgia, serif" },
  { name: "Inter", value: "Inter, sans-serif" },
];

const RELATED_TOOLS = [
  {
    title: "Merge PDF",
    description: "Combine multiple PDF files into a single organized document.",
    href: "/merge-pdf",
    format: "pdf" as const,
  },
  {
    title: "Split PDF",
    description: "Separate specific pages or split entire documents into new files.",
    href: "/split-pdf",
    format: "pdf" as const,
  },
];

const EDIT_PDF_JSON_LD = [
  buildWebApplicationSchema({
    name: "Edit PDF",
    description: "Add annotations, highlights, text, font styling, stamps, and shapes directly to PDF files.",
    path: "/edit-pdf",
    features: ["Add text and typography", "Custom font styles & colors", "Image & Stamp insertion", "Draw shapes & highlights"],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "PDF Tools", path: "/pdf-tools" },
    { name: "Edit PDF", path: "/edit-pdf" },
  ]),
  buildHowToSchema({
    name: "How to Edit a PDF Online",
    description: "Edit and annotate your PDF files directly in your web browser with zero server storage.",
    steps: [
      { name: "Upload PDF", text: "Select or drop your PDF document into the editor canvas." },
      { name: "Annotate & Edit", text: "Use text, font styling, image stamps, highlight, and shapes to modify your document." },
      { name: "Download PDF", text: "Click Download PDF to export your updated document with all changes applied." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Can I add text and customize font style in my PDF?",
      answer: "Yes. You can select font size, family, bold, italic, underline, and custom colors before placing text anywhere on the page.",
    },
    {
      question: "Can I insert images, logos, or signatures into a PDF?",
      answer: "Yes. Click 'Add Image/Stamp' to upload your image or digital signature and position it on any page.",
    },
    {
      question: "Are my documents secure?",
      answer: "Yes. All modifications execute safely with our Zero-Storage Guarantee.",
    },
  ]),
];

export default function EditPdfPage() {
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [activeTool, setActiveTool] = useState<EditorTool>("text");
  const [activeColor, setActiveColor] = useState<string>("#1f2937");
  const [fontSize, setFontSize] = useState<number>(16);
  const [fontFamily, setFontFamily] = useState<string>("Arial, sans-serif");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);

  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Dynamic user annotations (zero static mock text)
  const [annotations, setAnnotations] = useState<Annotation[]>([]);

  const [isExporting, setIsExporting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleFilesSelected = async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
      const newUrl = URL.createObjectURL(file);
      setPdfUrl(newUrl);
      setActiveFile(file);
      setAnnotations([]);
      setErrorMessage(null);
      setCurrentPage(1);

      try {
        const info = await pdfService.getInfo(file);
        if (info && typeof info.pages === "number" && info.pages > 0) {
          setTotalPages(info.pages);
        } else {
          setTotalPages(1);
        }
      } catch (err) {
        console.warn("Could not query PDF info from backend:", err);
        setTotalPages(1);
      }
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    if (activeTool === "select" || activeTool === "eraser" || activeTool === "image") return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / (zoomLevel / 100));
    const y = Math.round((e.clientY - rect.top) / (zoomLevel / 100));

    if (activeTool === "text") {
      const newText: TextAnnotation = {
        id: `text-${Date.now()}`,
        type: "text",
        x,
        y,
        text: "Click to edit text",
        fontSize,
        fontFamily,
        isBold,
        isItalic,
        isUnderline,
        color: activeColor,
        page: currentPage,
      };
      setAnnotations((prev) => [...prev, newText]);
    } else if (activeTool === "highlight") {
      const newHighlight: HighlightAnnotation = {
        id: `hl-${Date.now()}`,
        type: "highlight",
        x: Math.max(20, x - 100),
        y: Math.max(10, y - 10),
        width: 200,
        height: 22,
        color: activeColor === "#1f2937" ? "#fef08a" : activeColor,
        page: currentPage,
      };
      setAnnotations((prev) => [...prev, newHighlight]);
    } else if (activeTool === "rectangle") {
      const newRect: ShapeAnnotation = {
        id: `rect-${Date.now()}`,
        type: "rectangle",
        x: Math.max(20, x - 60),
        y: Math.max(20, y - 40),
        width: 140,
        height: 80,
        color: activeColor,
        page: currentPage,
      };
      setAnnotations((prev) => [...prev, newRect]);
    } else if (activeTool === "circle") {
      const newCircle: ShapeAnnotation = {
        id: `circ-${Date.now()}`,
        type: "circle",
        x: Math.max(20, x - 50),
        y: Math.max(20, y - 50),
        width: 100,
        height: 100,
        color: activeColor,
        page: currentPage,
      };
      setAnnotations((prev) => [...prev, newCircle]);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const newImage: ImageAnnotation = {
          id: `img-${Date.now()}`,
          type: "image",
          x: 100,
          y: 120,
          width: 160,
          height: 100,
          src: dataUrl,
          page: currentPage,
        };
        setAnnotations((prev) => [...prev, newImage]);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const removeAnnotation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  };

  const handleTextChange = (id: string, newText: string) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id && a.type === "text" ? { ...a, text: newText } : a))
    );
  };

  const handleExport = async () => {
    if (!activeFile) return;
    setIsExporting(true);
    setErrorMessage(null);

    try {
      const fileToProcess = activeFile;

      // Convert annotations to backend schema
      const exportAnnotations = annotations.map((a) => {
        if (a.type === "text") {
          return {
            type: "text",
            page: Math.max(0, a.page - 1),
            x: a.x,
            y: a.y,
            text: a.text,
            fontSize: a.fontSize,
            color: a.color,
          };
        }
        if (a.type === "image") {
          return {
            type: "image",
            page: Math.max(0, a.page - 1),
            x: a.x,
            y: a.y,
            width: a.width,
            height: a.height,
            image_base64: a.src,
          };
        }
        return {
          type: a.type,
          page: Math.max(0, a.page - 1),
          x: a.x,
          y: a.y,
          width: a.width,
          height: a.height,
          color: a.color,
        };
      });

      // Send to backend annotate endpoint
      const formData = new FormData();
      formData.append("file", fileToProcess);
      formData.append("annotations", JSON.stringify(exportAnnotations));

      const resultBlob = await httpService.postBlob("/pdf/annotate", formData);
      const exportFileName = fileToProcess.name.replace(/\.pdf$/i, "") + "_edited.pdf";
      httpService.downloadBlob(resultBlob, exportFileName);

      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err: any) {
      console.error("PDF export failed:", err);
      setErrorMessage(
        err.message ||
          "Failed to process edited PDF with backend API. Please make sure the server is running."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const resetEditor = () => {
    setActiveFile(null);
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
  };

  const isEditorActive = Boolean(activeFile);
  const currentAnnotations = annotations.filter((a) => a.page === currentPage);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={EDIT_PDF_JSON_LD} />

      {/* Hidden file input for Image / Stamp tool */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link href="/" className="hover:text-[#6e3c2e] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/pdf-tools" className="hover:text-[#6e3c2e] transition-colors">
              PDF Tools
            </Link>
            <span>/</span>
            <span className="text-[#6e3c2e] font-bold">Edit PDF</span>
          </nav>
        </div>
      </div>

      {/* PAGE HERO HEADER */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>Online PDF Editor &amp; Annotator</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Edit <span className="text-[#6e3c2e] underline decoration-[#2e8016]/40 underline-offset-4">PDF</span> Online
        </h1>
        <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Add text with custom font styles, insert images or stamps, highlight passages, and draw shapes directly onto your PDF.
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
            <Zap className="w-4 h-4 text-[#2e8016]" />
            <span>Instant Export</span>
          </div>
        </div>
      </section>

      {/* UPLOAD / DROPZONE SECTION */}
      {!isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-12 max-w-5xl">
          <FileDropzone
            colorScheme="pdf"
            buttonText="CHOOSE PDF FILE"
            dropText="or drop PDF file here to begin editing"
            accept=".pdf"
            multiple={false}
            onFilesSelected={handleFilesSelected}
          />
        </section>
      )}

      {/* INTERACTIVE IN-BROWSER PDF EDITOR STUDIO */}
      {isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16 max-w-5xl">
          {/* Top Editor Toolbar */}
          <div className="bg-white rounded-t-2xl border border-gray-200 border-b-0 shadow-sm p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Document metadata info */}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center font-bold text-xs">
                  PDF
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900 truncate max-w-[180px] sm:max-w-xs">
                    {activeFile ? activeFile.name : "Blank Document"}
                  </h3>
                  <p className="text-[10px] text-gray-500 font-medium">
                    {activeFile
                      ? `${(activeFile.size / (1024 * 1024)).toFixed(2)} MB • ${totalPages} Page${totalPages > 1 ? "s" : ""}`
                      : "Interactive Mode"}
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
                  onClick={() => setAnnotations([])}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Clear all annotations"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
                  <span className="hidden sm:inline">Clear All</span>
                </button>

                <button
                  type="button"
                  onClick={handleExport}
                  disabled={isExporting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#2e8016] hover:bg-[#256812] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isExporting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Exporting...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Editing Tools Bar */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
              {/* Tool Selector Buttons */}
              <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTool("select")}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTool === "select"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Select mode"
                >
                  <MousePointer className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Select</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("text")}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTool === "text"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Add text"
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>Text</span>
                </button>

                {/* Add Image / Stamp Button */}
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-gray-700 hover:text-gray-900 hover:bg-white transition-all cursor-pointer"
                  title="Upload and insert Image or Stamp"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#2e8016]" />
                  <span>Add Image</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("highlight")}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTool === "highlight"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Highlight content"
                >
                  <Highlighter className="w-3.5 h-3.5" />
                  <span>Highlight</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("rectangle")}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTool === "rectangle"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Draw rectangle box"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Rectangle</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("circle")}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTool === "circle"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Draw circle"
                >
                  <Circle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Circle</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("eraser")}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTool === "eraser"
                      ? "bg-white text-red-600 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Eraser tool"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Erase</span>
                </button>
              </div>

              {/* Font Styling & Palette Controls */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Text Formatting Controls */}
                {activeTool === "text" && (
                  <div className="flex items-center gap-1.5 border-r border-gray-200 pr-3">
                    {/* Font Family */}
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="bg-gray-100 border border-gray-200 rounded px-2 py-1 text-xs font-semibold text-gray-800 focus:outline-none"
                    >
                      {FONT_FAMILIES.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.name}
                        </option>
                      ))}
                    </select>

                    {/* Font Size */}
                    <select
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
                      className="bg-gray-100 border border-gray-200 rounded px-1.5 py-1 text-xs font-semibold text-gray-800 focus:outline-none"
                    >
                      <option value={12}>12 px</option>
                      <option value={14}>14 px</option>
                      <option value={16}>16 px</option>
                      <option value={18}>18 px</option>
                      <option value={22}>22 px</option>
                      <option value={28}>28 px</option>
                      <option value={36}>36 px</option>
                    </select>

                    {/* Bold Toggle */}
                    <button
                      type="button"
                      onClick={() => setIsBold(!isBold)}
                      className={`p-1 rounded cursor-pointer transition-colors ${
                        isBold ? "bg-[#6e3c2e] text-white" : "text-gray-600 hover:bg-gray-100"
                      }`}
                      title="Bold"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>

                    {/* Italic Toggle */}
                    <button
                      type="button"
                      onClick={() => setIsItalic(!isItalic)}
                      className={`p-1 rounded cursor-pointer transition-colors ${
                        isItalic ? "bg-[#6e3c2e] text-white" : "text-gray-600 hover:bg-gray-100"
                      }`}
                      title="Italic"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>

                    {/* Underline Toggle */}
                    <button
                      type="button"
                      onClick={() => setIsUnderline(!isUnderline)}
                      className={`p-1 rounded cursor-pointer transition-colors ${
                        isUnderline ? "bg-[#6e3c2e] text-white" : "text-gray-600 hover:bg-gray-100"
                      }`}
                      title="Underline"
                    >
                      <Underline className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Color Palette */}
                <div className="flex items-center gap-1.5 border-r border-gray-200 pr-3">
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
                          ? "ring-2 ring-offset-1 ring-[#6e3c2e] scale-110 border-white"
                          : "border-gray-200 hover:scale-105"
                      }`}
                    />
                  ))}
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center gap-1 text-gray-600">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(75, z - 10))}
                    className="p-1 hover:bg-gray-100 rounded text-gray-600 cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono font-bold text-gray-700 min-w-[42px] text-center">
                    {zoomLevel}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
                    className="p-1 hover:bg-gray-100 rounded text-gray-600 cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Document Workspace Canvas */}
          <div className="bg-gray-200/90 rounded-b-2xl border border-gray-200 border-t-0 p-4 sm:p-8 flex flex-col items-center justify-center min-h-[640px] overflow-auto">
            <div
              ref={canvasRef}
              onClick={handleCanvasClick}
              style={{
                transform: `scale(${zoomLevel / 100})`,
                transformOrigin: "top center",
              }}
              className="relative w-full max-w-2xl bg-white shadow-2xl rounded-sm p-4 sm:p-6 min-h-[820px] cursor-crosshair transition-transform select-none overflow-hidden"
            >
              {/* Actual Uploaded PDF Viewer or Clean Canvas */}
              {pdfUrl ? (
                <iframe
                  key={`${pdfUrl}-p-${currentPage}`}
                  src={`${pdfUrl}#toolbar=0&navpanes=0&page=${currentPage}`}
                  className="w-full h-full min-h-[800px] border-0 rounded pointer-events-none select-none"
                  title="Document Preview"
                />
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[750px] text-gray-400 select-none">
                  <FileText className="w-16 h-16 text-gray-300 mb-3" />
                  <p className="text-sm font-bold text-gray-600">Clean Editor Canvas</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Click anywhere on this page to insert text, stamps, or shapes
                  </p>
                </div>
              )}

              {/* Dynamic Interactive Annotations Overlay Layer */}
              <div className="absolute inset-0 z-10 pointer-events-auto">
                {currentAnnotations.map((ann) => {
                  if (ann.type === "text") {
                    return (
                      <div
                        key={ann.id}
                        style={{
                          position: "absolute",
                          left: `${ann.x}px`,
                          top: `${ann.y}px`,
                          color: ann.color,
                          fontSize: `${ann.fontSize}px`,
                          fontFamily: ann.fontFamily,
                          fontWeight: ann.isBold ? "bold" : "normal",
                          fontStyle: ann.isItalic ? "italic" : "normal",
                          textDecoration: ann.isUnderline ? "underline" : "none",
                        }}
                        className="group cursor-move flex items-center gap-1 border border-transparent hover:border-dashed hover:border-gray-400 p-1 rounded bg-white/40 backdrop-blur-2xs"
                      >
                        <input
                          type="text"
                          value={ann.text}
                          onChange={(e) => handleTextChange(ann.id, e.target.value)}
                          className="bg-transparent border-none outline-none font-semibold"
                          style={{
                            color: ann.color,
                            fontSize: `${ann.fontSize}px`,
                            fontFamily: ann.fontFamily,
                            fontWeight: ann.isBold ? "bold" : "normal",
                            fontStyle: ann.isItalic ? "italic" : "normal",
                            textDecoration: ann.isUnderline ? "underline" : "none",
                          }}
                        />
                        <button
                          type="button"
                          onClick={(e) => removeAnnotation(ann.id, e)}
                          className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 text-xs px-1"
                          title="Delete text"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  }

                  if (ann.type === "image") {
                    return (
                      <div
                        key={ann.id}
                        style={{
                          position: "absolute",
                          left: `${ann.x}px`,
                          top: `${ann.y}px`,
                          width: `${ann.width}px`,
                          height: `${ann.height}px`,
                        }}
                        className="group cursor-move relative border border-transparent hover:border-dashed hover:border-blue-400 rounded p-0.5"
                      >
                        <img
                          src={ann.src}
                          alt="Stamp Annotation"
                          className="w-full h-full object-contain pointer-events-none"
                        />
                        <button
                          type="button"
                          onClick={(e) => removeAnnotation(ann.id, e)}
                          className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow-xs"
                          title="Delete stamp"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  }

                  if (ann.type === "highlight") {
                    return (
                      <div
                        key={ann.id}
                        style={{
                          position: "absolute",
                          left: `${ann.x}px`,
                          top: `${ann.y}px`,
                          width: `${ann.width}px`,
                          height: `${ann.height}px`,
                          backgroundColor: ann.color,
                        }}
                        className="group opacity-45 hover:opacity-70 rounded cursor-move transition-opacity relative"
                      >
                        <button
                          type="button"
                          onClick={(e) => removeAnnotation(ann.id, e)}
                          className="absolute -top-3 -right-2 opacity-0 group-hover:opacity-100 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center"
                          title="Delete highlight"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  }

                  if (ann.type === "rectangle") {
                    return (
                      <div
                        key={ann.id}
                        style={{
                          position: "absolute",
                          left: `${ann.x}px`,
                          top: `${ann.y}px`,
                          width: `${ann.width}px`,
                          height: `${ann.height}px`,
                          borderColor: ann.color,
                        }}
                        className="group border-2 rounded-sm cursor-move flex items-start justify-end p-1 relative"
                      >
                        <button
                          type="button"
                          onClick={(e) => removeAnnotation(ann.id, e)}
                          className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 text-xs"
                          title="Delete shape"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  }

                  if (ann.type === "circle") {
                    return (
                      <div
                        key={ann.id}
                        style={{
                          position: "absolute",
                          left: `${ann.x}px`,
                          top: `${ann.y}px`,
                          width: `${ann.width}px`,
                          height: `${ann.height}px`,
                          borderColor: ann.color,
                        }}
                        className="group border-2 rounded-full cursor-move flex items-start justify-end p-1 relative"
                      >
                        <button
                          type="button"
                          onClick={(e) => removeAnnotation(ann.id, e)}
                          className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 text-xs"
                          title="Delete circle"
                        >
                          ✕
                        </button>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            </div>

            {/* Bottom Page Navigation Controls */}
            <div className="mt-4 flex items-center gap-3 bg-white/95 backdrop-blur-xs px-5 py-2 rounded-full shadow-md text-xs font-bold text-gray-700">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-full hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1 rounded-full hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ERROR TOAST NOTIFICATION */}
      {errorMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-5 max-w-md">
          <p className="text-xs font-semibold">{errorMessage}</p>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-white/80 hover:text-white font-bold text-sm ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* SUCCESS TOAST NOTIFICATION */}
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2e8016] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5" />
          <div>
            <p className="text-xs font-bold">PDF Successfully Exported!</p>
            <p className="text-[11px] text-white/90">Your edited document has been downloaded.</p>
          </div>
        </div>
      )}

      {/* HOW TO EDIT PDF IN 3 EASY STEPS */}
      <section className="bg-white border-t border-gray-200 py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33] tracking-tight">
              How to Edit PDF Online in 3 Simple Steps
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              No software installations or account sign-ups needed. Everything happens instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#6e3c2e] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Upload Your PDF</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Choose a PDF file from your device, Google Drive, Dropbox, or drag and drop it into the dropzone.
              </p>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#2e8016] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Add Text &amp; Annotations</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Add text with custom font styles, insert images or stamps, highlight passages, and draw shapes.
              </p>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#6e3c2e] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Download Edited PDF</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Click &ldquo;Download PDF&rdquo; to instantly export and save your newly edited document with crisp original quality.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE APNIPDFS EDIT PDF */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33] tracking-tight">
              Powerful PDF Editing Features
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Designed for professionals, students, and businesses who value speed, privacy, and precision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center mb-4">
                <Type className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Full Typography Control</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Customize font size, font family (Arial, Times, Courier, Georgia), bold, italic, underline, and color.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#2e8016]/10 text-[#2e8016] flex items-center justify-center mb-4">
                <ImageIcon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Add Images &amp; Stamps</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Insert company logos, personal signatures, approved/confidential stamps, or any image file directly onto pages.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Square className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Draw Shapes &amp; Boxes</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Add rectangular boxes, circles, and borders to emphasize key points, formulas, or sections.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <Highlighter className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Highlighter Tool</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Mark important passages and legal clauses using translucent yellow, green, or custom highlight overlays.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">100% Privacy Guarantee</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Documents are handled with zero persistent server storage under our Zero-Storage policy.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#2e8016]/10 text-[#2e8016] flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Lossless Resolution</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                All original fonts, vector diagrams, and high-res imagery remain crystal clear upon export.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EDIT PDF FREQUENTLY ASKED QUESTIONS */}
      <section className="py-16 bg-white border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fbf5f3] text-[#6e3c2e] text-xs font-bold uppercase tracking-wider mb-3">
              <HelpCircle className="w-3.5 h-3.5" />
              FAQ
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33]">
              Frequently Asked Questions About Editing PDFs
            </h2>
          </div>

          <Accordion allowMultiple={false} defaultValue={["faq-1"]}>
            <AccordionItem value="faq-1">
              <AccordionTrigger>How do I edit a PDF file online for free?</AccordionTrigger>
              <AccordionContent>
                Upload your PDF using the &ldquo;CHOOSE PDF FILE&rdquo; dropzone above. Once the document loads in the editor, select the Text, Image, Highlight, or Shape tool from the top toolbar to modify your document. When finished, click &ldquo;Download PDF&rdquo; to save your edited file.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-2">
              <AccordionTrigger>Can I add custom fonts, bold, and colors?</AccordionTrigger>
              <AccordionContent>
                Yes! When the Text tool is active, you can choose font family (Arial, Times New Roman, Courier, Georgia, Inter), toggle Bold, Italic, or Underline, change font size, and pick any color from the palette.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-3">
              <AccordionTrigger>Can I insert my logo or digital signature?</AccordionTrigger>
              <AccordionContent>
                Yes. Click &ldquo;Add Image&rdquo; to upload any JPG or PNG image, signature stamp, or logo, and place it anywhere on your PDF.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-4">
              <AccordionTrigger>Is my document confidential and safe?</AccordionTrigger>
              <AccordionContent>
                Yes, completely. ApniPDFs uses 256-bit SSL encryption. We follow a strict zero-retention architecture: your documents are never permanently stored, viewed, or shared with anyone.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* RELATED PDF TOOLS */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Explore Other PDF Tools</h2>
              <p className="text-xs text-gray-500 mt-1">Boost your productivity with our complete PDF toolkit.</p>
            </div>
            <Link
              href="/pdf-tools"
              className="text-xs font-bold text-[#6e3c2e] hover:underline flex items-center gap-1"
            >
              <span>View All 26+ PDF Tools</span>
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {RELATED_TOOLS.map((tool) => (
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
