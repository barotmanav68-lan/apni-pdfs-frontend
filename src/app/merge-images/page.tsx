"use client";

import React, { useState, useRef, useCallback } from "react";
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
  Files,
  MoveUp,
  MoveDown,
  Trash2,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Plus,
  ImageIcon,
  FilePlus,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface MergeImageFile {
  id: string;
  file: File;
  name: string;
  size: string;
  previewUrl: string;
}

type MergeOrientation = "horizontal" | "vertical" | "grid";

// ─── Canvas merge helper ──────────────────────────────────────────────────────

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Could not load image"));
    el.src = src;
  });
}

async function buildMergedBlob(
  items: MergeImageFile[],
  orientation: MergeOrientation,
  mime: string,
  quality?: number
): Promise<Blob> {
  // Load all images in parallel using their blob-URL previews
  const imgs = await Promise.all(items.map((f) => loadImg(f.previewUrl)));

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  if (orientation === "horizontal") {
    const h = Math.max(...imgs.map((i) => i.naturalHeight));
    const widths = imgs.map((i) => Math.round((i.naturalWidth / i.naturalHeight) * h));
    canvas.width = widths.reduce((a, b) => a + b, 0);
    canvas.height = h;
    let x = 0;
    imgs.forEach((img, i) => {
      ctx.drawImage(img, x, 0, widths[i], h);
      x += widths[i];
    });
  } else if (orientation === "vertical") {
    const w = Math.max(...imgs.map((i) => i.naturalWidth));
    const heights = imgs.map((i) => Math.round((i.naturalHeight / i.naturalWidth) * w));
    canvas.width = w;
    canvas.height = heights.reduce((a, b) => a + b, 0);
    let y = 0;
    imgs.forEach((img, i) => {
      ctx.drawImage(img, 0, y, w, heights[i]);
      y += heights[i];
    });
  } else {
    // Grid — 2 columns, uniform cell size = max dimensions across all images
    const cols = 2;
    const cellW = Math.max(...imgs.map((i) => i.naturalWidth));
    const cellH = Math.max(...imgs.map((i) => i.naturalHeight));
    canvas.width = cellW * cols;
    canvas.height = cellH * Math.ceil(imgs.length / cols);
    imgs.forEach((img, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * cellW + (cellW - img.naturalWidth) / 2;
      const y = row * cellH + (cellH - img.naturalHeight) / 2;
      ctx.drawImage(img, x, y, img.naturalWidth, img.naturalHeight);
    });
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob returned null"))),
      mime,
      quality
    );
  });
}

// ─── JSON-LD ──────────────────────────────────────────────────────────────────

const MERGE_IMAGES_JSON_LD = [
  buildWebApplicationSchema({
    name: "Merge Images Online",
    description:
      "Combine multiple JPG, PNG, and WebP pictures horizontally, vertically, or into a collage grid online.",
    path: "/merge-images",
    category: "MultimediaApplication",
    features: [
      "Combine images horizontally, vertically, or in a 2-column grid",
      "Reorder photos with real thumbnail previews",
      "Export as high-resolution PNG or JPG with zero watermarks",
      "Processed entirely in-browser — Zero-Storage Guarantee",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Image Tools", path: "/image-tools" },
    { name: "Merge Images", path: "/merge-images" },
  ]),
  buildHowToSchema({
    name: "How to Merge Images Online",
    description: "Stitch multiple pictures together in 3 simple steps.",
    steps: [
      { name: "Select Images", text: "Choose two or more PNG, JPG, or WebP photos." },
      { name: "Choose Layout", text: "Pick Horizontal, Vertical, or Grid and reorder photos." },
      { name: "Merge and Download", text: "Click Merge Images to stitch and download with no watermark." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Can I merge images of different dimensions?",
      answer:
        "Yes. Images are scaled to a common dimension along the stitching axis while each photo's aspect ratio is preserved.",
    },
    {
      question: "Does merging reduce quality or add a watermark?",
      answer:
        "No. Photos are stitched at full native resolution using the Canvas API and exported without any watermark.",
    },
    {
      question: "Are my photos stored or uploaded to a server?",
      answer:
        "No. All processing happens entirely in your browser. No image ever leaves your device.",
    },
  ]),
];

const RELATED_IMAGE_TOOLS = [
  {
    title: "Edit Image",
    description: "Rotate, flip, adjust brightness, contrast, and apply filters to your photos.",
    href: "/image",
    format: "image" as const,
    badge: "New",
  },
  {
    title: "Split Image",
    description: "Divide pictures into halves, grid tiles, or equal slices with ease.",
    href: "/split-image",
    format: "image" as const,
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function MergeImagesPage() {
  const [files, setFiles] = useState<MergeImageFile[]>([]);
  const [orientation, setOrientation] = useState<MergeOrientation>("horizontal");
  const [outputFormat, setOutputFormat] = useState<"png" | "jpg">("png");
  const [isMerging, setIsMerging] = useState(false);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [mergedPreviewUrl, setMergedPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const addInputRef = useRef<HTMLInputElement>(null);
  const dropInputRef = useRef<HTMLInputElement>(null);

  // ── Add files ────────────────────────────────────────────────────────────────

  const addRawFiles = useCallback((rawFiles: FileList | null) => {
    if (!rawFiles || rawFiles.length === 0) return;
    const incoming: MergeImageFile[] = Array.from(rawFiles)
      .filter((f) => f.type.startsWith("image/"))
      .map((f, i) => ({
        id: `${Date.now()}-${i}-${Math.random()}`,
        file: f,
        name: f.name,
        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
        previewUrl: URL.createObjectURL(f),
      }));
    if (!incoming.length) return;
    setFiles((prev) => [...prev, ...incoming]);
    // invalidate old merge result
    setMergedBlob(null);
    setMergedPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });
    setErrorMessage(null);
  }, []);

  // ── Reorder / remove ─────────────────────────────────────────────────────────

  const moveUp = (idx: number) => {
    setFiles((prev) => {
      if (idx === 0) return prev;
      const next = [...prev];
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      return next;
    });
    resetMerge();
  };

  const moveDown = (idx: number) => {
    setFiles((prev) => {
      if (idx === prev.length - 1) return prev;
      const next = [...prev];
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
      return next;
    });
    resetMerge();
  };

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
    resetMerge();
  };

  const clearAll = () => {
    setFiles((prev) => { prev.forEach((f) => URL.revokeObjectURL(f.previewUrl)); return []; });
    resetMerge();
  };

  const resetMerge = () => {
    setMergedBlob(null);
    setMergedPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });
    setErrorMessage(null);
  };

  // ── Drag & drop on the empty state zone ──────────────────────────────────────

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    addRawFiles(e.dataTransfer.files);
  };

  // ── Merge ────────────────────────────────────────────────────────────────────

  const handleMerge = async () => {
    if (files.length < 2) return;
    setIsMerging(true);
    setErrorMessage(null);
    // Clear old result
    setMergedBlob(null);
    setMergedPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });

    try {
      const mime = outputFormat === "jpg" ? "image/jpeg" : "image/png";
      const quality = mime === "image/jpeg" ? 0.95 : undefined;
      const blob = await buildMergedBlob(files, orientation, mime, quality);
      const previewUrl = URL.createObjectURL(blob);
      setMergedBlob(blob);
      setMergedPreviewUrl(previewUrl);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Merge failed. Please check your images and try again."
      );
    } finally {
      setIsMerging(false);
    }
  };

  // ── Download ─────────────────────────────────────────────────────────────────

  const handleDownload = () => {
    if (!mergedBlob) return;
    const url = URL.createObjectURL(mergedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Merged_Image.${outputFormat}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={MERGE_IMAGES_JSON_LD} />

      {/* Hidden file inputs */}
      <input
        ref={dropInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => addRawFiles(e.target.files)}
      />
      <input
        ref={addInputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={(e) => { addRawFiles(e.target.files); if (addInputRef.current) addInputRef.current.value = ""; }}
      />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-6">
        <nav className="flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-amber-600 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/image-tools" className="hover:text-amber-600 transition-colors">Image Tools</Link>
          <span>/</span>
          <span className="text-amber-600 font-bold">Merge Images</span>
        </nav>
      </div>

      {/* Hero */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-50 text-amber-800 border border-amber-200 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>100% Free &amp; Zero-Storage Image Merger</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Merge{" "}
          <span className="text-amber-600 underline decoration-amber-300 underline-offset-4">Images</span>{" "}
          Online
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
          Stitch multiple JPG, PNG, or WebP photos side-by-side, stacked, or in a grid — all inside your browser with no uploads.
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
            <Zap className="w-4 h-4 text-amber-600" />
            <span>Client-Side Canvas Stitching</span>
          </div>
        </div>
      </div>

      {/* ── Empty state: custom dropzone ── */}
      {files.length === 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`w-full rounded-3xl bg-amber-500 p-4 sm:p-6 transition-all duration-200 shadow-md ${
              isDragging ? "scale-[1.01] ring-4 ring-white/60" : ""
            }`}
          >
            <div
              className={`w-full py-14 px-4 rounded-2xl border-2 border-dashed border-white/70 flex flex-col items-center justify-center text-center transition-all ${
                isDragging ? "border-white bg-black/5" : ""
              }`}
            >
              <ImageIcon className="w-14 h-14 text-white/70 mb-5" />
              <button
                type="button"
                onClick={() => dropInputRef.current?.click()}
                className="flex items-center gap-2.5 px-8 py-4 rounded-lg bg-white text-gray-900 font-extrabold text-sm uppercase tracking-wide hover:bg-amber-50 transition-colors cursor-pointer shadow-xl"
              >
                <FilePlus className="w-5 h-5" />
                CHOOSE IMAGES
              </button>
              <p className="mt-4 text-sm font-semibold text-white/95">
                or drop multiple JPG, PNG, or WebP files here to merge
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ── Merger workspace ── */}
      {files.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8">

            {/* Top bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-gray-100 gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Files className="w-5 h-5 text-amber-600" />
                  Selected Images ({files.length})
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Arrange images in the order you want them stitched.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearAll}
                  className="px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-xl text-xs font-bold hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => addInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold hover:bg-amber-100/70 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-amber-600" />
                  Add More
                </button>
              </div>
            </div>

            {/* Orientation selector */}
            <div className="mt-6">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                Stitch Orientation
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    { value: "horizontal", label: "Horizontal", desc: "Side-by-side, left to right" },
                    { value: "vertical",   label: "Vertical",   desc: "Stacked top to bottom" },
                    { value: "grid",       label: "2-Col Grid", desc: "Multi-panel 2-column layout" },
                  ] as { value: MergeOrientation; label: string; desc: string }[]
                ).map(({ value, label, desc }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => { setOrientation(value); resetMerge(); }}
                    className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                      orientation === value
                        ? "border-amber-600 bg-amber-50/50 shadow-2xs"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <span className="text-sm font-bold text-gray-900 block mb-0.5">{label}</span>
                    <span className="text-xs text-gray-500">{desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* File list with real thumbnails */}
            <div className="mt-6 space-y-3">
              {files.map((file, idx) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-gray-50/70 border border-gray-200/80 hover:border-amber-200 hover:bg-amber-50/20 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-white border border-gray-200 text-amber-700 text-[10px] font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="w-14 h-14 rounded-xl border border-amber-100 overflow-hidden shrink-0 bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={file.previewUrl}
                        alt={file.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-bold text-gray-900 truncate">{file.name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{file.size}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveUp(idx)}
                      disabled={idx === 0}
                      className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-amber-600 hover:border-amber-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <MoveUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDown(idx)}
                      disabled={idx === files.length - 1}
                      className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-amber-600 hover:border-amber-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <MoveDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFile(file.id)}
                      className="p-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-rose-600 hover:border-rose-200 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Merged preview */}
            {mergedPreviewUrl && (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
                <p className="text-xs font-bold text-emerald-700 mb-3 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Merged preview — ready to download
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mergedPreviewUrl}
                  alt="Merged result"
                  className="w-full rounded-xl border border-emerald-100 object-contain max-h-96"
                />
              </div>
            )}

            {/* Error */}
            {errorMessage && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700">
                {errorMessage}
              </div>
            )}

            {/* Footer: format + actions */}
            <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-700">Output:</span>
                <div className="inline-flex rounded-xl bg-gray-100 p-1 text-xs font-bold">
                  {(["png", "jpg"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => { setOutputFormat(fmt); resetMerge(); }}
                      className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                        outputFormat === fmt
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
                {mergedBlob && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-[#2e8016] text-white hover:bg-[#256a12] shadow-sm transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download {outputFormat.toUpperCase()}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleMerge}
                  disabled={isMerging || files.length < 2}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all cursor-pointer"
                >
                  {isMerging ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Merging...
                    </>
                  ) : (
                    <>
                      <Files className="w-4 h-4" />
                      {mergedBlob ? "Re-Merge" : "Merge Images"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* How it Works */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            How to Merge Images in 3 Steps
          </h2>
          <p className="text-sm text-gray-600 mt-2">
            Entirely private, client-side, and preserves 100% of your photo resolution.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 font-black text-xs flex items-center justify-center mb-4 border border-amber-200">1</span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Upload Images</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Drag and drop two or more JPG, PNG, or WebP photos.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 font-black text-xs flex items-center justify-center mb-4 border border-amber-200">2</span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Set Orientation</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Choose horizontal, vertical, or grid layout and arrange the image order.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200/90 shadow-2xs">
            <span className="w-8 h-8 rounded-lg bg-[#f2f9f0] text-[#2e8016] font-black text-xs flex items-center justify-center mb-4 border border-[#cbe4c5]">3</span>
            <h3 className="text-base font-bold text-gray-900 mb-1">Merge &amp; Save</h3>
            <p className="text-xs text-gray-600 leading-relaxed">Click &quot;Merge Images&quot;, see the live preview, then download.</p>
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
              <p className="text-[11px] text-gray-500 mt-0.5">Photos are processed in browser memory, never stored.</p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-gray-200 flex items-center gap-3">
            <Zap className="w-6 h-6 text-amber-600" />
            <div>
              <h4 className="text-xs font-bold text-gray-900">Full-Resolution Output</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Stitched at native pixel density with no compression loss.</p>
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
              Can I merge images of different dimensions?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes. Images are scaled to a common dimension along the stitching axis while each photo&apos;s aspect ratio is preserved.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-2" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Does merging reduce quality or add a watermark?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. Photos are stitched at full native resolution using the Canvas API and exported without any watermark.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-3" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-600 py-4">
              Are my photos stored or uploaded to a server?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              No. All processing happens entirely in your browser. No image ever leaves your device.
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
