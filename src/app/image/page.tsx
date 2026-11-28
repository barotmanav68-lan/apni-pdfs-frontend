"use client";

import React, { useState, useRef, useCallback } from "react";
import Link from "next/link";
import FileDropzone from "@/components/common/FileDropzone";
import ToolCard from "@/components/common/ToolCard";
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
  RotateCcw,
  Upload,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  ImageIcon,
  Eye,
} from "lucide-react";

function RotateCwIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.85.83 6.72 2.24L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}

function RefreshCwIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}

function FlipHorizontalIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 7 5 5-5 5V7z" />
      <path d="m21 7-5 5 5 5V7z" />
      <path d="M12 20v2" />
      <path d="M12 14v2" />
      <path d="M12 8v2" />
      <path d="M12 2v2" />
    </svg>
  );
}

function FlipVerticalIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m7 3 5 5 5-5H7z" />
      <path d="m7 21 5-5 5 5H7z" />
      <path d="M20 12h2" />
      <path d="M14 12h2" />
      <path d="M8 12h2" />
      <path d="M2 12h2" />
    </svg>
  );
}

function SunMediumIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function ContrastIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 18a6 6 0 0 0 0-12v12z" />
    </svg>
  );
}

function DropletsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z" />
      <path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97" />
    </svg>
  );
}

function BlendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="9" r="7" />
      <circle cx="15" cy="15" r="7" />
    </svg>
  );
}

function PaletteIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </svg>
  );
}

function GaugeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 14 4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  );
}

// ─── Types ─────────────────────────────────────────────────────────────────────

interface EditOptions {
  greyscale: boolean;
  brightness: number; // 0–200, 100 = unchanged
  contrast: number;   // 0–200, 100 = unchanged
  saturation: number; // 0–200, 100 = unchanged
  blur: number;       // 0–20px
  sepia: number;      // 0–100%
  hueRotate: number;  // 0–360deg
  opacity: number;    // 0–100%
  rotation: number;   // 0, 90, 180, 270
  flipH: boolean;
  flipV: boolean;
}

const DEFAULT_OPTIONS: EditOptions = {
  greyscale: false,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  sepia: 0,
  hueRotate: 0,
  opacity: 100,
  rotation: 0,
  flipH: false,
  flipV: false,
};

// ─── Related Tools ──────────────────────────────────────────────────────────────

const RELATED_IMAGE_TOOLS = [
  {
    title: "Merge Images",
    description: "Stitch multiple JPG, PNG, or WebP photos together horizontally, vertically, or in a grid.",
    href: "/merge-images",
    format: "image" as const,
    badge: "Popular",
  },
  {
    title: "Split Image",
    description: "Slice a single picture into equal halves, thirds, or a custom grid of tiles.",
    href: "/split-image",
    format: "image" as const,
  },
];

// ─── JSON-LD ────────────────────────────────────────────────────────────────────

const EDIT_IMAGE_JSON_LD = [
  buildWebApplicationSchema({
    name: "Edit Image Online",
    description: "Rotate, flip, adjust brightness, contrast, saturation, and apply grayscale to images directly in your browser.",
    path: "/image",
    category: "MultimediaApplication",
    features: [
      "Rotate image 90° left or right",
      "Flip image horizontally or vertically",
      "Adjust brightness, contrast, and saturation with sliders",
      "One-click grayscale conversion",
      "Download edited image with zero watermarks",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Image Tools", path: "/image-tools" },
    { name: "Edit Image", path: "/image" },
  ]),
  buildHowToSchema({
    name: "How to Edit an Image Online",
    description: "Apply adjustments to your photo in three simple steps.",
    steps: [
      { name: "Upload Image", text: "Drag and drop or choose your JPG, PNG, or WebP image." },
      { name: "Apply Edits", text: "Rotate, flip, adjust brightness/contrast/saturation, or convert to grayscale." },
      { name: "Download", text: "Click Download to save your edited image with no watermark." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Which image formats are supported?",
      answer: "You can upload JPG, JPEG, PNG, and WebP images. The edited file is downloaded in the same format as the original.",
    },
    {
      question: "Does editing reduce image quality?",
      answer: "No. Adjustments are applied server-side at full resolution. No watermark is added and no quality degradation occurs beyond what you explicitly set.",
    },
    {
      question: "Are my images stored on your servers?",
      answer: "No. Per our Zero-Storage Guarantee, uploaded images are processed ephemerally and immediately discarded — never stored or shared.",
    },
    {
      question: "Can I reset all edits back to the original?",
      answer: "Yes. Click the Reset button at any time to restore all sliders and toggles to their default values.",
    },
  ]),
];

// ─── Helpers ────────────────────────────────────────────────────────────────────

function cssFilterString(opts: EditOptions): string {
  const parts: string[] = [];
  if (opts.greyscale) parts.push("grayscale(100%)");
  if (opts.brightness !== 100) parts.push(`brightness(${opts.brightness}%)`);
  if (opts.contrast !== 100) parts.push(`contrast(${opts.contrast}%)`);
  if (opts.saturation !== 100) parts.push(`saturate(${opts.saturation}%)`);
  if (opts.blur > 0) parts.push(`blur(${opts.blur}px)`);
  if (opts.sepia > 0) parts.push(`sepia(${opts.sepia}%)`);
  if (opts.hueRotate !== 0) parts.push(`hue-rotate(${opts.hueRotate}deg)`);
  if (opts.opacity !== 100) parts.push(`opacity(${opts.opacity}%)`);
  return parts.join(" ") || "none";
}

function cssTransformString(opts: EditOptions): string {
  const parts: string[] = [];
  if (opts.rotation !== 0) parts.push(`rotate(${opts.rotation}deg)`);
  if (opts.flipH) parts.push("scaleX(-1)");
  if (opts.flipV) parts.push("scaleY(-1)");
  return parts.join(" ") || "none";
}

// ─── Component ──────────────────────────────────────────────────────────────────

export default function EditImagePage() {
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [opts, setOpts] = useState<EditOptions>(DEFAULT_OPTIONS);
  const [isExporting, setIsExporting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const prevPreviewUrl = useRef<string | null>(null);

  // ── File selection ───────────────────────────────────────────────────────────

  const handleFilesSelected = useCallback((files: File[]) => {
    if (!files.length) return;
    const file = files[0];

    if (prevPreviewUrl.current) {
      URL.revokeObjectURL(prevPreviewUrl.current);
    }
    const url = URL.createObjectURL(file);
    prevPreviewUrl.current = url;

    setActiveFile(file);
    setPreviewUrl(url);
    setOpts(DEFAULT_OPTIONS);
    setErrorMessage(null);
    setShowSuccess(false);
  }, []);

  const handleReset = () => {
    setOpts(DEFAULT_OPTIONS);
    setErrorMessage(null);
    setShowSuccess(false);
  };

  const handleChangeFile = () => {
    if (prevPreviewUrl.current) {
      URL.revokeObjectURL(prevPreviewUrl.current);
      prevPreviewUrl.current = null;
    }
    setActiveFile(null);
    setPreviewUrl(null);
    setOpts(DEFAULT_OPTIONS);
    setErrorMessage(null);
    setShowSuccess(false);
  };

  // ── Rotation helpers ─────────────────────────────────────────────────────────

  const rotateLeft = () =>
    setOpts((o) => ({ ...o, rotation: ((o.rotation - 90 + 360) % 360) as 0 | 90 | 180 | 270 }));

  const rotateRight = () =>
    setOpts((o) => ({ ...o, rotation: ((o.rotation + 90) % 360) as 0 | 90 | 180 | 270 }));

  // ── Export — apply all effects via Canvas, download client-side ─────────────

  const handleDownload = async () => {
    if (!activeFile || !previewUrl) return;
    setIsExporting(true);
    setErrorMessage(null);

    try {
      // 1. Load the original image into a HTMLImageElement
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Failed to load image"));
        el.src = previewUrl;
      });

      // 2. Work out canvas dimensions after rotation
      const isRotated90or270 = opts.rotation === 90 || opts.rotation === 270;
      const cw = isRotated90or270 ? img.naturalHeight : img.naturalWidth;
      const ch = isRotated90or270 ? img.naturalWidth : img.naturalHeight;

      const canvas = document.createElement("canvas");
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d")!;

      // 3. Build the CSS filter string (same helper used for preview)
      ctx.filter = cssFilterString(opts);

      // 4. Apply transform: translate to center, rotate, flip, draw
      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      if (opts.rotation !== 0) ctx.rotate((opts.rotation * Math.PI) / 180);
      ctx.scale(opts.flipH ? -1 : 1, opts.flipV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      ctx.restore();

      // 5. Determine output MIME type from original file extension
      const ext = activeFile.name.split(".").pop()?.toLowerCase() ?? "png";
      const mime = ext === "jpg" || ext === "jpeg" ? "image/jpeg" : "image/png";
      const quality = mime === "image/jpeg" ? 0.95 : undefined;

      // 6. Convert canvas → Blob → download
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            setErrorMessage("Failed to generate image. Please try again.");
            setIsExporting(false);
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = activeFile.name.replace(/\.[^.]+$/, "") + "_edited." + ext;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);

          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 4000);
          setIsExporting(false);
        },
        mime,
        quality
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to process image. Please try again.";
      setErrorMessage(msg);
      setIsExporting(false);
    }
  };

  const isEditorActive = Boolean(activeFile && previewUrl);
  const hasEdits =
    opts.greyscale ||
    opts.brightness !== 100 ||
    opts.contrast !== 100 ||
    opts.saturation !== 100 ||
    opts.blur !== 0 ||
    opts.sepia !== 0 ||
    opts.hueRotate !== 0 ||
    opts.opacity !== 100 ||
    opts.rotation !== 0 ||
    opts.flipH ||
    opts.flipV;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={EDIT_IMAGE_JSON_LD} />

      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link href="/" className="hover:text-amber-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/image-tools" className="hover:text-amber-600 transition-colors">
              Image Tools
            </Link>
            <span>/</span>
            <span className="text-amber-600 font-bold">Edit Image</span>
          </nav>
        </div>
      </div>

      {/* ── Hero ── */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Free Online Image Editor</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Edit{" "}
          <span className="text-amber-600 underline decoration-amber-300 underline-offset-4">
            Image
          </span>{" "}
          Online
        </h1>
        <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Rotate, flip, and fine-tune brightness, contrast, and saturation — or convert to grayscale — with one click.
        </p>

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
            <Zap className="w-4 h-4 text-amber-500" />
            <span>No Watermark</span>
          </div>
        </div>
      </section>

      {/* ── Dropzone (upload state) ── */}
      {!isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-12 max-w-5xl">
          <FileDropzone
            colorScheme="image"
            buttonText="CHOOSE IMAGE FILE"
            dropText="or drop JPG, PNG, or WebP here to start editing"
            accept="image/*"
            multiple={false}
            onFilesSelected={handleFilesSelected}
          />
        </section>
      )}

      {/* ── Editor (active state) ── */}
      {isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16 max-w-5xl">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            {/* Top bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900 truncate max-w-[200px] sm:max-w-xs">
                    {activeFile!.name}
                  </p>
                  <p className="text-[10px] text-gray-500 font-medium">
                    {(activeFile!.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleChangeFile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-gray-500" />
                  <span className="hidden sm:inline">Change Image</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!hasEdits}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <RefreshCwIcon className="w-3.5 h-3.5 text-gray-500" />
                  <span className="hidden sm:inline">Reset</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isExporting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isExporting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Downloading...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Main editor layout */}
            <div className="flex flex-col lg:flex-row">

              {/* ── Left: Image preview ── */}
              <div className="flex-1 bg-gray-100 flex items-center justify-center min-h-[320px] lg:min-h-[520px] p-6 overflow-hidden">
                <div className="relative max-w-full max-h-full overflow-hidden rounded-lg shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl!}
                    alt="Preview"
                    style={{
                      filter: cssFilterString(opts),
                      transform: cssTransformString(opts),
                      maxWidth: "100%",
                      maxHeight: "460px",
                      objectFit: "contain",
                      display: "block",
                      transition: "filter 0.15s ease, transform 0.2s ease",
                    }}
                  />
                </div>
              </div>

              {/* ── Right: Controls panel ── */}
              <div className="w-full lg:w-72 xl:w-80 border-t lg:border-t-0 lg:border-l border-gray-100 flex flex-col overflow-y-auto lg:max-h-[640px]">

                {/* ── Transform section ── */}
                <div className="px-5 py-4 border-b border-gray-100">
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-3">
                    Transform
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {/* Rotate left */}
                    <button
                      type="button"
                      onClick={rotateLeft}
                      className="flex flex-col items-center gap-1.5 py-3 rounded-xl border border-gray-200 hover:border-amber-300 hover:bg-amber-50 text-gray-700 text-[11px] font-bold transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-5 h-5 text-amber-600" />
                      <span>Rotate Left</span>
                    </button>

                    {/* Rotate right */}
                    <button
                      type="button"
                      onClick={rotateRight}
                      className="flex flex-col items-center gap-1.5 py-3 rounded-xl border border-gray-200 hover:border-amber-300 hover:bg-amber-50 text-gray-700 text-[11px] font-bold transition-all cursor-pointer"
                    >
                      <RotateCwIcon className="w-5 h-5 text-amber-600" />
                      <span>Rotate Right</span>
                    </button>

                    {/* Flip horizontal */}
                    <button
                      type="button"
                      onClick={() => setOpts((o) => ({ ...o, flipH: !o.flipH }))}
                      className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                        opts.flipH
                          ? "border-amber-400 bg-amber-50 text-amber-700"
                          : "border-gray-200 hover:border-amber-300 hover:bg-amber-50 text-gray-700"
                      }`}
                    >
                      <FlipHorizontalIcon className="w-5 h-5 text-amber-600" />
                      <span>Flip H</span>
                    </button>

                    {/* Flip vertical */}
                    <button
                      type="button"
                      onClick={() => setOpts((o) => ({ ...o, flipV: !o.flipV }))}
                      className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                        opts.flipV
                          ? "border-amber-400 bg-amber-50 text-amber-700"
                          : "border-gray-200 hover:border-amber-300 hover:bg-amber-50 text-gray-700"
                      }`}
                    >
                      <FlipVerticalIcon className="w-5 h-5 text-amber-600" />
                      <span>Flip V</span>
                    </button>
                  </div>

                  {/* Rotation badge */}
                  {opts.rotation !== 0 && (
                    <p className="mt-2 text-center text-[11px] font-semibold text-amber-700 bg-amber-50 rounded-lg py-1">
                      Rotated {opts.rotation}°
                    </p>
                  )}
                </div>

                {/* ── Adjustments section ── */}
                <div className="px-5 py-4 border-b border-gray-100 space-y-4 flex-1">
                  <h3 className="text-[11px] font-black uppercase tracking-widest text-gray-400">
                    Adjustments
                  </h3>

                  {/* Brightness */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                        <SunMediumIcon className="w-3.5 h-3.5 text-amber-500" />
                        Brightness
                      </label>
                      <span className="text-xs font-mono text-gray-500">{opts.brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      value={opts.brightness}
                      onChange={(e) =>
                        setOpts((o) => ({ ...o, brightness: Number(e.target.value) }))
                      }
                      className="w-full h-1.5 rounded-full accent-amber-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 mt-0.5 font-medium">
                      <span>Dark</span>
                      <span>Bright</span>
                    </div>
                  </div>

                  {/* Contrast */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                        <ContrastIcon className="w-3.5 h-3.5 text-gray-600" />
                        Contrast
                      </label>
                      <span className="text-xs font-mono text-gray-500">{opts.contrast}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      value={opts.contrast}
                      onChange={(e) =>
                        setOpts((o) => ({ ...o, contrast: Number(e.target.value) }))
                      }
                      className="w-full h-1.5 rounded-full accent-gray-700 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 mt-0.5 font-medium">
                      <span>Low</span>
                      <span>High</span>
                    </div>
                  </div>

                  {/* Saturation */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                        <DropletsIcon className="w-3.5 h-3.5 text-blue-500" />
                        Saturation
                      </label>
                      <span className="text-xs font-mono text-gray-500">{opts.saturation}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      value={opts.saturation}
                      onChange={(e) =>
                        setOpts((o) => ({ ...o, saturation: Number(e.target.value) }))
                      }
                      className="w-full h-1.5 rounded-full accent-blue-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-gray-400 mt-0.5 font-medium">
                      <span>Gray</span>
                      <span>Vivid</span>
                    </div>
                  </div>

                  {/* Grayscale toggle */}
                  <div>
                    <h4 className="text-[11px] font-black uppercase tracking-widest text-gray-400 mb-2">
                      Filters
                    </h4>

                    {/* Blur */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                          <BlendIcon className="w-3.5 h-3.5 text-purple-500" />
                          Blur
                        </label>
                        <span className="text-xs font-mono text-gray-500">{opts.blur}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={20}
                        step={0.5}
                        value={opts.blur}
                        onChange={(e) =>
                          setOpts((o) => ({ ...o, blur: Number(e.target.value) }))
                        }
                        className="w-full h-1.5 rounded-full accent-purple-500 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-0.5 font-medium">
                        <span>Sharp</span>
                        <span>Soft</span>
                      </div>
                    </div>

                    {/* Sepia */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                          <PaletteIcon className="w-3.5 h-3.5 text-yellow-700" />
                          Sepia
                        </label>
                        <span className="text-xs font-mono text-gray-500">{opts.sepia}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={opts.sepia}
                        onChange={(e) =>
                          setOpts((o) => ({ ...o, sepia: Number(e.target.value) }))
                        }
                        className="w-full h-1.5 rounded-full accent-yellow-700 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-0.5 font-medium">
                        <span>None</span>
                        <span>Full Sepia</span>
                      </div>
                    </div>

                    {/* Hue Rotate */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                          <GaugeIcon className="w-3.5 h-3.5 text-pink-500" />
                          Hue Rotate
                        </label>
                        <span className="text-xs font-mono text-gray-500">{opts.hueRotate}°</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        value={opts.hueRotate}
                        onChange={(e) =>
                          setOpts((o) => ({ ...o, hueRotate: Number(e.target.value) }))
                        }
                        className="w-full h-1.5 rounded-full accent-pink-500 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-0.5 font-medium">
                        <span>0°</span>
                        <span>360°</span>
                      </div>
                    </div>

                    {/* Opacity */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                          <Eye className="w-3.5 h-3.5 text-teal-500" />
                          Opacity
                        </label>
                        <span className="text-xs font-mono text-gray-500">{opts.opacity}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={opts.opacity}
                        onChange={(e) =>
                          setOpts((o) => ({ ...o, opacity: Number(e.target.value) }))
                        }
                        className="w-full h-1.5 rounded-full accent-teal-500 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-gray-400 mt-0.5 font-medium">
                        <span>Transparent</span>
                        <span>Solid</span>
                      </div>
                    </div>

                    {/* Grayscale toggle */}
                    <button
                      type="button"
                      onClick={() => setOpts((o) => ({ ...o, greyscale: !o.greyscale }))}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        opts.greyscale
                          ? "border-gray-500 bg-gray-100 text-gray-800"
                          : "border-gray-200 hover:border-gray-400 hover:bg-gray-50 text-gray-600"
                      }`}
                    >
                      <span>Grayscale</span>
                      <span
                        className={`w-9 h-5 rounded-full transition-colors relative ${
                          opts.greyscale ? "bg-gray-700" : "bg-gray-200"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                            opts.greyscale ? "translate-x-4" : "translate-x-0"
                          }`}
                        />
                      </span>
                    </button>
                  </div>
                </div>

                {/* ── Note on download ── */}
                <div className="px-5 py-3 bg-amber-50 border-t border-amber-100">
                  <p className="text-[11px] text-amber-700 font-medium leading-relaxed">
                    All effects are applied directly in your browser via Canvas — what you see in the
                    preview is exactly what you get in the downloaded file.
                  </p>
                </div>
              </div>
            </div>

            {/* Success / error banners */}
            {showSuccess && (
              <div className="mx-5 mb-4 mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-[#2e8016] shrink-0" />
                <span>Image downloaded successfully!</span>
              </div>
            )}

            {errorMessage && (
              <div className="mx-5 mb-4 mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700">
                {errorMessage}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── How it Works ── */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            How to Edit an Image in 3 Steps
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Private, instant, and completely free — no account needed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 font-black text-xs flex items-center justify-center mb-4 border border-amber-200">
              1
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Upload Your Image</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Click &quot;Choose Image File&quot; or drag and drop a JPG, PNG, or WebP photo.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 font-black text-xs flex items-center justify-center mb-4 border border-amber-200">
              2
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Apply Edits</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Rotate or flip the image, drag the brightness, contrast, and saturation sliders, or toggle grayscale.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#f2f9f0] text-[#2e8016] font-black text-xs flex items-center justify-center mb-4 border border-[#cbe4c5]">
              3
            </span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Download</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Click the Download button to save your edited image. No watermark, no sign-up.
            </p>
          </div>
        </div>
      </section>

      {/* ── Trust badges ── */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#2e8016] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Zero-Storage Guarantee</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Your image is never stored on any server.</p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Zap className="w-6 h-6 text-amber-500" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Instant Preview</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">See your changes live before downloading.</p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Lock className="w-6 h-6 text-[#6e3c2e] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">No Watermarks</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Download a clean copy, completely free.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl mb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-amber-500" />
            <span>Frequently Asked Questions</span>
          </h2>
        </div>

        <Accordion className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Which image formats are supported?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              You can upload JPG, JPEG, PNG, and WebP images. The edited file is downloaded in the same format as the original.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Does editing reduce image quality?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. Adjustments are applied server-side at full resolution with no quality degradation beyond what you explicitly set. No watermark is ever added.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Are my images stored on your servers?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. Per our Zero-Storage Guarantee, uploaded images are processed ephemerally and immediately discarded — never stored or shared with third parties.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-4" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Can I reset all edits back to the original?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes. Click the &quot;Reset&quot; button at any time to restore all sliders and toggles to their default values and return the preview to the original image.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* ── Related tools ── */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">More Image Tools</h2>
          <Link
            href="/image-tools"
            className="text-xs font-bold text-amber-600 hover:underline flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {RELATED_IMAGE_TOOLS.map((tool) => (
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
    </div>
  );
}
