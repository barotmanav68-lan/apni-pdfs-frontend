"use client";

import React, { useState, useRef, useCallback } from "react";
import Link from "next/link";
import ToolCard from "@/components/common/ToolCard";
import { imageService, httpService } from "@/services";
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
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ImageIcon,
  FilePlus,
  ArrowRight,
  Sliders,
} from "lucide-react";

// ─── JSON-LD ──────────────────────────────────────────────────────────────────

const JSON_LD = [
  buildWebApplicationSchema({
    name: "PNG to JPG Converter",
    description:
      "Convert PNG images to smaller, shareable JPG files online. Adjust quality, preserve detail, and download instantly — free.",
    path: "/png-to-jpg",
    features: [
      "Convert PNG to compressed JPG/JPEG",
      "Adjustable output quality (10–100)",
      "Transparent areas composited onto white background",
      "Zero-Storage Guarantee — files never stored",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Image Tools", path: "/image-tools" },
    { name: "PNG to JPG", path: "/png-to-jpg" },
  ]),
  buildHowToSchema({
    name: "How to Convert PNG to JPG Online",
    description: "Convert a PNG image to a smaller JPG in 3 simple steps.",
    steps: [
      { name: "Upload PNG", text: "Drag and drop or select your PNG image." },
      { name: "Set Quality", text: "Choose output quality between 10 and 100." },
      { name: "Download JPG", text: "Click Convert and download the resulting JPG." },
    ],
  }),
  buildFaqSchema([
    {
      question: "What happens to transparent areas in my PNG?",
      answer:
        "Transparent pixels are composited onto a white background before saving as JPG, since JPG does not support transparency.",
    },
    {
      question: "What quality setting should I use?",
      answer:
        "92 is the default and gives an excellent balance of file size and visual quality. Use 75–85 for smaller web files or 95–100 for near-lossless output.",
    },
    {
      question: "Is my image uploaded to your servers?",
      answer:
        "Yes, it is sent to our server for conversion and then immediately deleted. We never store your files permanently.",
    },
    {
      question: "Can I batch convert multiple PNGs?",
      answer:
        "Currently one image is processed per conversion. Upload each file individually.",
    },
  ]),
];

const RELATED_TOOLS = [
  {
    title: "JPG to PNG",
    description: "Convert JPG photos to lossless PNG with transparency support.",
    href: "/jpg-to-png",
    format: "image" as const,
  },
  {
    title: "Image to WebP",
    description: "Convert JPG and PNG to modern WebP for faster web delivery.",
    href: "/image-to-webp",
    format: "image" as const,
    badge: "Fast Web",
  },
  {
    title: "Image to PDF",
    description: "Combine one or more images into a polished PDF document.",
    href: "/image-to-pdf",
    format: "image" as const,
    badge: "Popular",
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function PngToJpgPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [quality, setQuality] = useState(92);
  const [isConverting, setIsConverting] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (resultPreviewUrl) URL.revokeObjectURL(resultPreviewUrl);
    setFile(null);
    setPreviewUrl(null);
    setResultBlob(null);
    setResultPreviewUrl(null);
    setErrorMessage(null);
  }, [previewUrl, resultPreviewUrl]);

  const handleFile = useCallback(
    (selected: File | null) => {
      if (!selected) return;
      if (!selected.type.startsWith("image/")) {
        setErrorMessage("Please select a valid image file.");
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (resultPreviewUrl) URL.revokeObjectURL(resultPreviewUrl);
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
      setResultBlob(null);
      setResultPreviewUrl(null);
      setErrorMessage(null);
    },
    [previewUrl, resultPreviewUrl]
  );

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0] ?? null);
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsConverting(true);
    setErrorMessage(null);
    if (resultPreviewUrl) URL.revokeObjectURL(resultPreviewUrl);
    setResultBlob(null);
    setResultPreviewUrl(null);

    try {
      const blob = await imageService.pngToJpg(file, quality);
      const url = URL.createObjectURL(blob);
      setResultBlob(blob);
      setResultPreviewUrl(url);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Conversion failed. Please try again."
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    httpService.downloadBlob(resultBlob, `${baseName}.jpg`);
  };

  const outputSize = resultBlob
    ? resultBlob.size > 1024 * 1024
      ? `${(resultBlob.size / (1024 * 1024)).toFixed(2)} MB`
      : `${(resultBlob.size / 1024).toFixed(1)} KB`
    : null;

  const qualityLabel =
    quality >= 90 ? "High quality" : quality >= 70 ? "Balanced" : "Smaller file";

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={JSON_LD} />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-6">
        <nav className="flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-amber-700 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/image-tools" className="hover:text-amber-700 transition-colors">Image Tools</Link>
          <span>/</span>
          <span className="text-amber-700 font-bold">PNG to JPG</span>
        </nav>
      </div>

      {/* Hero */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-50 text-amber-800 border border-amber-200 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Smaller, Shareable Images</span>
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
          Convert{" "}
          <span className="text-amber-600 underline decoration-amber-300 underline-offset-4">PNG to JPG</span>{" "}
          Online
        </h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Shrink large PNG files into compact, universally compatible JPG images. Adjust quality and download in seconds.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>256-bit TLS Encrypted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-600" />
            <span>Adjustable Quality</span>
          </div>
        </div>
      </div>

      {/* Workspace */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xl overflow-hidden p-6 sm:p-10">

          {/* Drop zone */}
          {!file && (
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`w-full rounded-2xl bg-amber-500 p-4 transition-all duration-200 ${
                isDragging ? "scale-[1.01] ring-4 ring-white/60" : ""
              }`}
            >
              <div
                className={`w-full py-14 px-4 rounded-xl border-2 border-dashed border-white/70 flex flex-col items-center justify-center text-center transition-all ${
                  isDragging ? "border-white bg-black/5" : ""
                }`}
              >
                <ImageIcon className="w-14 h-14 text-white/70 mb-5" />
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="flex items-center gap-2.5 px-8 py-4 rounded-lg bg-white text-gray-900 font-extrabold text-sm uppercase tracking-wide hover:bg-amber-50 transition-colors cursor-pointer shadow-xl"
                >
                  <FilePlus className="w-5 h-5" />
                  CHOOSE PNG FILE
                </button>
                <p className="mt-4 text-sm font-semibold text-white/95">
                  or drop a PNG image here
                </p>
              </div>
            </div>
          )}

          {/* File selected */}
          {file && !resultBlob && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Preview */}
              <div className="rounded-2xl border border-gray-200 overflow-hidden bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl!} alt={file.name} className="w-full max-h-72 object-contain" />
              </div>

              {/* File info */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-200 text-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <ImageIcon className="w-5 h-5 text-amber-600 shrink-0" />
                  <span className="font-semibold text-gray-900 truncate">{file.name}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-3">
                  <span className="text-xs text-gray-500 font-mono">
                    {file.size > 1024 * 1024
                      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
                      : `${(file.size / 1024).toFixed(1)} KB`}
                  </span>
                  <button type="button" onClick={reset} className="text-xs text-gray-400 hover:text-red-500 font-bold transition-colors">✕</button>
                </div>
              </div>

              {/* Quality slider */}
              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider">
                  <Sliders className="w-4 h-4 text-amber-600" />
                  <span>Output Quality</span>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={1}
                    value={quality}
                    onChange={(e) => { setQuality(Number(e.target.value)); setResultBlob(null); }}
                    className="flex-1 accent-amber-500"
                  />
                  <div className="text-right shrink-0 w-24">
                    <span className="text-sm font-black text-gray-900">{quality}</span>
                    <span className="text-xs text-gray-500 ml-1.5">{qualityLabel}</span>
                  </div>
                </div>
              </div>

              {/* Error */}
              {errorMessage && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {errorMessage}
                </div>
              )}

              {/* Action */}
              <button
                type="button"
                onClick={handleConvert}
                disabled={isConverting}
                className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/30 transition-all duration-200 disabled:opacity-60 cursor-pointer"
              >
                {isConverting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Converting to JPG…
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4" />
                    Convert to JPG
                  </>
                )}
              </button>
            </div>
          )}

          {/* Success */}
          {resultBlob && (
            <div className="space-y-6 text-center animate-in zoom-in-95 duration-200 py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">JPG Ready!</h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">Your image has been converted to JPG.</p>
              </div>

              <div className="rounded-2xl border border-emerald-200 overflow-hidden bg-emerald-50/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={resultPreviewUrl!} alt="Converted JPG" className="w-full max-h-72 object-contain" />
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 max-w-sm mx-auto text-left flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center gap-2.5 truncate pr-2">
                  <ImageIcon className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-semibold truncate">{file?.name.replace(/\.[^/.]+$/, "")}.jpg</span>
                </div>
                <span className="shrink-0 font-mono text-gray-500">{outputSize}</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download JPG
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-gray-500" />
                  Convert Another
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Smaller File Size</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              JPG uses lossy compression to produce files significantly smaller than PNG, speeding up web pages and email attachments.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Sliders className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Adjustable Quality</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Slide between 10 and 100 to balance file size versus visual detail — the preview updates after conversion.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Privacy First</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Files are transferred over 256-bit TLS and deleted immediately after conversion. Nothing is stored.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight flex items-center justify-center gap-2">
            <HelpCircle className="w-6 h-6 text-amber-600" />
            Frequently Asked Questions
          </h2>
        </div>
        <Accordion className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-700 py-4">
              What happens to transparent areas in my PNG?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Transparent pixels are composited onto a white background before saving as JPG, since JPG does not support transparency.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-2" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-700 py-4">
              What quality setting should I use?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              92 is the default and gives an excellent balance of file size and visual quality. Use 75–85 for smaller web files or 95–100 for near-lossless output.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="faq-3" className="bg-white border border-gray-200 rounded-2xl px-5">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-700 py-4">
              Is my image uploaded to your servers?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 pb-4 leading-relaxed">
              Yes, it is sent to our server for conversion and then immediately deleted. We never store your files permanently.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Related Tools */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <h2 className="text-xl font-black text-gray-900 mb-6">More Image Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {RELATED_TOOLS.map((tool) => (
            <ToolCard
              key={tool.href}
              title={tool.title}
              description={tool.description}
              href={tool.href}
              format={tool.format}
              badge={"badge" in tool ? tool.badge : undefined}
            />
          ))}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />
    </main>
  );
}
