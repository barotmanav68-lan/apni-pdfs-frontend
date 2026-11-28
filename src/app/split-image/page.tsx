"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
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
  Upload,
  Scissors,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  ImageIcon,
  FilePlus,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type SplitMode = "halves_v" | "halves_h" | "grid_2x2" | "grid_3x3";

interface SliceRect { x: number; y: number; w: number; h: number; label: string }
interface SliceResult { blob: Blob; previewUrl: string; label: string }

// ─── Canvas helpers ───────────────────────────────────────────────────────────

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Failed to load image"));
    el.src = src;
  });
}

function blobFromCanvas(canvas: HTMLCanvasElement, mime: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob returned null"))),
      mime,
      quality
    )
  );
}

function getSliceRects(mode: SplitMode, w: number, h: number): SliceRect[] {
  switch (mode) {
    case "halves_v": {
      const hw = Math.floor(w / 2);
      return [
        { x: 0,  y: 0, w: hw,     h, label: "Left" },
        { x: hw, y: 0, w: w - hw, h, label: "Right" },
      ];
    }
    case "halves_h": {
      const hh = Math.floor(h / 2);
      return [
        { x: 0, y: 0,  w, h: hh,     label: "Top" },
        { x: 0, y: hh, w, h: h - hh, label: "Bottom" },
      ];
    }
    case "grid_2x2": {
      const cw = Math.floor(w / 2), ch = Math.floor(h / 2);
      return [
        { x: 0,  y: 0,  w: cw,     h: ch,     label: "Top-Left" },
        { x: cw, y: 0,  w: w - cw, h: ch,     label: "Top-Right" },
        { x: 0,  y: ch, w: cw,     h: h - ch, label: "Bottom-Left" },
        { x: cw, y: ch, w: w - cw, h: h - ch, label: "Bottom-Right" },
      ];
    }
    case "grid_3x3": {
      const rects: SliceRect[] = [];
      const labels = [
        "Top-Left","Top-Center","Top-Right",
        "Mid-Left","Mid-Center","Mid-Right",
        "Bot-Left","Bot-Center","Bot-Right",
      ];
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const x = Math.floor((col / 3) * w);
          const y = Math.floor((row / 3) * h);
          const sw = Math.floor(((col + 1) / 3) * w) - x;
          const sh = Math.floor(((row + 1) / 3) * h) - y;
          rects.push({ x, y, w: sw, h: sh, label: labels[row * 3 + col] });
        }
      }
      return rects;
    }
  }
}

async function splitImage(
  previewUrl: string,
  mode: SplitMode,
  mime: string,
  quality?: number
): Promise<SliceResult[]> {
  const img = await loadImg(previewUrl);
  const rects = getSliceRects(mode, img.naturalWidth, img.naturalHeight);

  const results: SliceResult[] = [];
  for (const rect of rects) {
    const canvas = document.createElement("canvas");
    canvas.width = rect.w;
    canvas.height = rect.h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h, 0, 0, rect.w, rect.h);
    const blob = await blobFromCanvas(canvas, mime, quality);
    results.push({ blob, previewUrl: URL.createObjectURL(blob), label: rect.label });
  }
  return results;
}

// ─── JSON-LD ──────────────────────────────────────────────────────────────────

const SPLIT_IMAGE_JSON_LD = [
  buildWebApplicationSchema({
    name: "Split Image Online",
    description:
      "Divide pictures into halves or multi-tile grids with zero resolution loss — entirely in your browser.",
    path: "/split-image",
    category: "MultimediaApplication",
    features: [
      "Split into left/right or top/bottom halves",
      "Cut into 2×2 or 3×3 Instagram grid tiles",
      "Pixel-perfect lossless Canvas cropping",
      "Zero-Storage Guarantee — nothing uploaded",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Image Tools", path: "/image-tools" },
    { name: "Split Image", path: "/split-image" },
  ]),
  buildHowToSchema({
    name: "How to Split an Image Online",
    description: "Cut and partition photos in 3 simple steps.",
    steps: [
      { name: "Upload Picture", text: "Select or drag a JPG, PNG, or WebP image." },
      { name: "Choose Slice Mode", text: "Pick Vertical Halves, Horizontal Halves, 2×2 Quad, or 3×3 Grid." },
      { name: "Split and Download", text: "Click Split Image to preview and download each slice individually." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Can I use the 3×3 split for Instagram grid posts?",
      answer:
        "Yes. The 3×3 mode divides your photo into 9 matching square tiles ready for Instagram grids.",
    },
    {
      question: "Will splitting reduce sharpness or add a watermark?",
      answer:
        "No. Each slice is copied directly from the original pixel buffer via Canvas API — no quality loss, no watermark.",
    },
    {
      question: "Is my image uploaded to any server?",
      answer:
        "Never. All slicing runs in your browser. No file ever leaves your device.",
    },
  ]),
];

const RELATED_IMAGE_TOOLS = [
  {
    title: "Merge Images",
    description: "Stitch multiple photos side-by-side, stacked, or in a grid.",
    href: "/merge-images",
    format: "image" as const,
    badge: "Popular",
  },
  {
    title: "Edit Image",
    description: "Rotate, flip, adjust brightness, contrast, and apply filters.",
    href: "/image",
    format: "image" as const,
    badge: "New",
  },
];

const MODE_OPTIONS: { value: SplitMode; label: string; desc: string; count: number }[] = [
  { value: "halves_v",  label: "Left & Right",    desc: "2 vertical halves",        count: 2 },
  { value: "halves_h",  label: "Top & Bottom",    desc: "2 horizontal halves",       count: 2 },
  { value: "grid_2x2",  label: "2×2 Quad Grid",   desc: "4 equal square tiles",      count: 4 },
  { value: "grid_3x3",  label: "3×3 Grid (IG)",   desc: "9-tile Instagram grid",     count: 9 },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function SplitImagePage() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl]  = useState<string | null>(null);
  const [splitMode, setSplitMode]    = useState<SplitMode>("halves_v");
  const [outputFmt, setOutputFmt]    = useState<"png" | "jpg">("png");
  const [isSplitting, setIsSplitting] = useState(false);
  const [slices, setSlices]          = useState<SliceResult[]>([]);
  const [errorMsg, setErrorMsg]      = useState<string | null>(null);

  const fileInputRef    = useRef<HTMLInputElement>(null);
  const changeInputRef  = useRef<HTMLInputElement>(null);

  const prevPreview = useRef<string | null>(null);

  // ── Load file ────────────────────────────────────────────────────────────────

  const loadFile = (f: File) => {
    if (prevPreview.current) URL.revokeObjectURL(prevPreview.current);
    slices.forEach((s) => URL.revokeObjectURL(s.previewUrl));
    const url = URL.createObjectURL(f);
    prevPreview.current = url;
    setSourceFile(f);
    setPreviewUrl(url);
    setSlices([]);
    setErrorMsg(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) loadFile(f);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith("image/")) loadFile(f);
  };

  const handleRemove = () => {
    if (prevPreview.current) URL.revokeObjectURL(prevPreview.current);
    slices.forEach((s) => URL.revokeObjectURL(s.previewUrl));
    prevPreview.current = null;
    setSourceFile(null);
    setPreviewUrl(null);
    setSlices([]);
    setErrorMsg(null);
  };

  const resetSlices = () => {
    slices.forEach((s) => URL.revokeObjectURL(s.previewUrl));
    setSlices([]);
    setErrorMsg(null);
  };

  // ── Split ────────────────────────────────────────────────────────────────────

  const handleSplit = async () => {
    if (!previewUrl) return;
    setIsSplitting(true);
    resetSlices();

    try {
      const mime = outputFmt === "jpg" ? "image/jpeg" : "image/png";
      const quality = mime === "image/jpeg" ? 0.95 : undefined;
      const result = await splitImage(previewUrl, splitMode, mime, quality);
      setSlices(result);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Split failed. Please try again.");
    } finally {
      setIsSplitting(false);
    }
  };

  // ── Download ─────────────────────────────────────────────────────────────────

  const downloadSlice = (slice: SliceResult, idx: number) => {
    const baseName = sourceFile?.name.replace(/\.[^.]+$/, "") ?? "image";
    const url = URL.createObjectURL(slice.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}_${slice.label}_${idx + 1}.${outputFmt}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadAll = () => {
    slices.forEach((slice, idx) => {
      setTimeout(() => downloadSlice(slice, idx), idx * 200);
    });
  };

  const sliceCount = MODE_OPTIONS.find((m) => m.value === splitMode)?.count ?? 2;
  const gridClass =
    splitMode === "halves_h" ? "grid-cols-1" :
    splitMode === "halves_v" ? "grid-cols-2" :
    splitMode === "grid_2x2" ? "grid-cols-2" : "grid-cols-3";

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={SPLIT_IMAGE_JSON_LD} />

      {/* Hidden inputs */}
      <input ref={fileInputRef}   type="file" accept="image/*" className="hidden" onChange={handleInputChange} />
      <input ref={changeInputRef} type="file" accept="image/*" className="hidden" onChange={handleInputChange} />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-6">
        <nav className="flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-amber-600 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/image-tools" className="hover:text-amber-600 transition-colors">Image Tools</Link>
          <span>/</span>
          <span className="text-amber-600 font-bold">Split Image</span>
        </nav>
      </div>

      {/* Hero */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-50 text-amber-800 border border-amber-200 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>100% Free &amp; Zero-Storage Image Splitter</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Split{" "}
          <span className="text-amber-600 underline decoration-amber-300 underline-offset-4">Images</span>{" "}
          Online
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          Divide any photo into halves or a 2×2 / 3×3 grid with zero quality loss — all inside your browser.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-[#2e8016]" /><span>256-Bit SSL</span></div>
          <div className="flex items-center gap-1.5"><Lock className="w-4 h-4 text-[#6e3c2e]" /><span>Zero-Storage Guarantee</span></div>
          <div className="flex items-center gap-1.5"><Zap className="w-4 h-4 text-amber-600" /><span>Lossless Canvas Slicing</span></div>
        </div>
      </div>

      {/* ── Empty state dropzone ── */}
      {!sourceFile && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="w-full rounded-3xl bg-amber-500 p-4 sm:p-6 shadow-md"
          >
            <div className="w-full py-14 px-4 rounded-2xl border-2 border-dashed border-white/70 flex flex-col items-center justify-center text-center">
              <ImageIcon className="w-14 h-14 text-white/70 mb-5" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2.5 px-8 py-4 rounded-lg bg-white text-gray-900 font-extrabold text-sm uppercase tracking-wide hover:bg-amber-50 transition-colors cursor-pointer shadow-xl"
              >
                <FilePlus className="w-5 h-5" />
                CHOOSE IMAGE
              </button>
              <p className="mt-4 text-sm font-semibold text-white/95">
                or drop a JPG, PNG, or WebP file here to split
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ── Splitter workspace ── */}
      {sourceFile && previewUrl && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8">

            {/* File header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-gray-100 gap-4">
              <div className="flex items-center gap-3">
                {/* Real thumbnail */}
                <div className="w-14 h-14 rounded-xl border border-amber-100 overflow-hidden shrink-0 bg-gray-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previewUrl} alt={sourceFile.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900 truncate max-w-xs">{sourceFile.name}</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {(sourceFile.size / (1024 * 1024)).toFixed(1)} MB
                    {slices.length > 0 && (
                      <span className="ml-2 text-[#2e8016] font-semibold">
                        → {slices.length} slices ready
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRemove}
                  className="px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Remove
                </button>
                <button
                  type="button"
                  onClick={() => changeInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold hover:bg-amber-100/70 transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-amber-600" />
                  Change Image
                </button>
              </div>
            </div>

            {/* Split mode selector */}
            <div className="mt-6">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                Slicing Mode
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {MODE_OPTIONS.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => { setSplitMode(m.value); resetSlices(); }}
                    className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                      splitMode === m.value
                        ? "border-amber-600 bg-amber-50/50 shadow-2xs"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <span className="text-sm font-bold text-gray-900 block mb-0.5">{m.label}</span>
                    <span className="text-xs text-gray-500">{m.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Slice results — real image tiles */}
            {slices.length > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-4">
                  Slices — click any tile to download it
                </h3>
                <div className={`grid gap-3 ${gridClass}`}>
                  {slices.map((slice, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => downloadSlice(slice, idx)}
                      className="group relative rounded-xl border border-gray-200 overflow-hidden bg-gray-50 hover:border-amber-400 transition-all cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slice.previewUrl}
                        alt={slice.label}
                        className="w-full object-contain"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center gap-1">
                          <Download className="w-6 h-6 text-white" />
                          <span className="text-white text-xs font-bold">{slice.label}</span>
                        </div>
                      </div>
                      <div className="absolute top-1.5 left-1.5 bg-black/50 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {idx + 1}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Placeholder grid before split */}
            {slices.length === 0 && !isSplitting && (
              <div className="mt-8 pt-6 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-4">
                  Slice Preview ({sliceCount} tiles after split)
                </h3>
                <div className={`grid gap-3 ${gridClass}`}>
                  {Array.from({ length: sliceCount }, (_, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center justify-center p-6 bg-gray-50 border border-dashed border-gray-300 rounded-xl text-center"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 font-black text-xs mb-2">
                        {i + 1}
                      </div>
                      <span className="text-xs font-bold text-gray-500">
                        {MODE_OPTIONS.find(m => m.value === splitMode)?.label} #{i + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Error */}
            {errorMsg && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700">
                {errorMsg}
              </div>
            )}

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-700">Output:</span>
                <div className="inline-flex rounded-xl bg-gray-100 p-1 text-xs font-bold">
                  {(["png", "jpg"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => { setOutputFmt(fmt); resetSlices(); }}
                      className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                        outputFmt === fmt
                          ? "bg-white text-gray-900 shadow-2xs"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                {slices.length > 0 && (
                  <button
                    type="button"
                    onClick={downloadAll}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[#2e8016] text-white hover:bg-[#256a12] shadow-sm transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download All ({slices.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSplit}
                  disabled={isSplitting}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer"
                >
                  {isSplitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Slicing...
                    </>
                  ) : (
                    <>
                      <Scissors className="w-4 h-4" />
                      {slices.length > 0 ? "Re-Split" : "Split Image"}
                    </>
                  )}
                </button>
              </div>
            </div>

            {slices.length > 0 && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-[#2e8016]" />
                {slices.length} slices ready. Click any tile to download it, or use &quot;Download All&quot;.
              </div>
            )}
          </div>
        </section>
      )}

      {/* How it Works */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            How to Split an Image in 3 Steps
          </h2>
          <p className="text-sm text-gray-600 mt-2">Completely private — runs entirely in your browser.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 font-black text-xs flex items-center justify-center mb-4 border border-amber-200">1</span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Upload Photo</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Drop or choose a JPG, PNG, or WebP image.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 font-black text-xs flex items-center justify-center mb-4 border border-amber-200">2</span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Choose Slice Mode</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Pick halves, 2×2 quad, or 3×3 Instagram grid.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#f2f9f0] text-[#2e8016] font-black text-xs flex items-center justify-center mb-4 border border-[#cbe4c5]">3</span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Download Slices</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Preview all tiles, then download individually or all at once.</p>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#2e8016] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Zero-Storage Guarantee</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Slices are cut in browser RAM and never stored.</p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Zap className="w-6 h-6 text-amber-600" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Lossless Canvas Slicing</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Copied directly from the original pixel buffer.</p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Lock className="w-6 h-6 text-[#6e3c2e] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">No Account Required</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">100% free, no watermark, no login.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl mb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-amber-600" />
            Frequently Asked Questions
          </h2>
        </div>
        <Accordion className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Can I use the 3×3 split for Instagram grid posts?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes. The 3×3 mode divides your photo into 9 matching tiles ready for Instagram grids.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-2" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Will splitting reduce sharpness or add a watermark?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. Each slice is copied directly from the original pixel buffer via Canvas API — no quality loss, no watermark.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-3" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Is my image uploaded to any server?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Never. All slicing runs in your browser. No file ever leaves your device.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Related tools */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">More Image Tools</h2>
          <Link href="/image-tools" className="text-xs font-bold text-amber-600 hover:underline flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {RELATED_IMAGE_TOOLS.map((tool) => (
            <ToolCard key={tool.title} title={tool.title} description={tool.description} href={tool.href} format={tool.format} badge={tool.badge} />
          ))}
        </div>
      </section>
    </main>
  );
}
