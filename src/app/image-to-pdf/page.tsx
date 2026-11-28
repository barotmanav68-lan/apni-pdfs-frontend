"use client";

import React, { useState } from "react";
import Link from "next/link";
import FileDropzone from "@/components/common/FileDropzone";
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
  RotateCcw,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Upload,
  MoveUp,
  MoveDown,
  Trash2,
  Plus,
  ImageIcon,
} from "lucide-react";

function SettingsIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 7h-9" />
      <path d="M14 17H5" />
      <circle cx="17" cy="17" r="3" />
      <circle cx="7" cy="7" r="3" />
    </svg>
  );
}

interface UploadedImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

const IMAGE_TO_PDF_JSON_LD = [
  buildWebApplicationSchema({
    name: "Image to PDF Converter",
    description: "Convert JPG, PNG, WEBP and multiple images into a single polished PDF document online. 100% free with customizable margins and page orientation.",
    path: "/image-to-pdf",
    features: [
      "Convert JPG, PNG, WEBP, and GIF to PDF",
      "Combine multiple images in custom order",
      "Custom page sizes (Fit, A4, Letter)",
      "Orientation & margin adjustments",
      "Instant browser download",
      "Zero-Storage Guarantee - 100% private",
    ],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Image Tools", path: "/image-tools" },
    { name: "Image to PDF", path: "/image-to-pdf" },
  ]),
  buildHowToSchema({
    name: "How to Convert Images to PDF Online",
    description: "Combine multiple photos or pictures into a single organized PDF in 3 simple steps.",
    steps: [
      { name: "Upload Images", text: "Drag and drop or select one or more JPG, PNG, or WEBP images." },
      { name: "Reorder & Configure", text: "Arrange your images in sequence and choose page size, orientation, and margins." },
      { name: "Download PDF", text: "Click 'Convert Images to PDF' to compile and download your document instantly." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Which image formats can I convert to PDF?",
      answer: "We support JPG, JPEG, PNG, WEBP, GIF, BMP, and TIFF images. You can even combine mixed formats together into a single PDF.",
    },
    {
      question: "Can I rearrange the order of images before generating the PDF?",
      answer: "Yes! Use the Up and Down arrow buttons next to each image thumbnail to arrange your photos in your exact preferred sequence.",
    },
    {
      question: "Will my images lose quality during the PDF conversion?",
      answer: "No. Our converter maintains original image resolution, color accuracy, and aspect ratio without aggressive lossy compression.",
    },
    {
      question: "Are my uploaded photos stored on your server?",
      answer: "Never. Under our strict Zero-Storage Guarantee, your images are handled in ephemeral memory solely during conversion and immediately discarded.",
    },
  ]),
];

const RELATED_TOOLS = [
  {
    title: "Edit Image",
    description: "Rotate, flip, crop, and adjust brightness/contrast directly in your browser.",
    href: "/image",
    format: "image" as const,
    badge: "Popular",
  },
  {
    title: "Merge Images",
    description: "Combine multiple photos horizontally or vertically into a single image.",
    href: "/merge-images",
    format: "image" as const,
  },
  {
    title: "Split Image",
    description: "Split an image into balanced horizontal or vertical slices effortlessly.",
    href: "/split-image",
    format: "image" as const,
  },
];

export default function ImageToPdfPage() {
  const [images, setImages] = useState<UploadedImageItem[]>([]);
  const [pageSize, setPageSize] = useState<"fit" | "a4" | "letter">("fit");
  const [orientation, setOrientation] = useState<"auto" | "portrait" | "landscape">("auto");
  const [margin, setMargin] = useState<"none" | "small" | "large">("none");
  const [isConverting, setIsConverting] = useState(false);
  const [convertedBlob, setConvertedBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFilesSelected = (selectedFiles: File[]) => {
    if (selectedFiles.length > 0) {
      const newItems: UploadedImageItem[] = selectedFiles.map((file) => ({
        id: Math.random().toString(36).substring(2, 9),
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      setImages((prev) => [...prev, ...newItems]);
      setConvertedBlob(null);
      setErrorMessage(null);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const moveUp = (index: number) => {
    if (index <= 0) return;
    setImages((prev) => {
      const next = [...prev];
      const temp = next[index - 1];
      next[index - 1] = next[index];
      next[index] = temp;
      return next;
    });
  };

  const moveDown = (index: number) => {
    if (index >= images.length - 1) return;
    setImages((prev) => {
      const next = [...prev];
      const temp = next[index + 1];
      next[index + 1] = next[index];
      next[index] = temp;
      return next;
    });
  };

  const handleConvert = async () => {
    if (images.length === 0) return;
    setIsConverting(true);
    setErrorMessage(null);

    try {
      const files = images.map((item) => item.file);
      const pdfBlob = await imageService.toPdf(files, {
        pageSize,
        orientation,
        margin,
      });
      setConvertedBlob(pdfBlob);
    } catch (err: any) {
      console.error("Image to PDF conversion failed:", err);
      setErrorMessage(
        err.message || "Failed to convert images to PDF. Please ensure all uploaded files are valid images."
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = () => {
    if (!convertedBlob) return;
    const baseName = images[0]?.file.name.replace(/\.[^/.]+$/, "") || "images";
    httpService.downloadBlob(convertedBlob, `${baseName}_converted.pdf`);
  };

  const resetAll = () => {
    images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    setImages([]);
    setConvertedBlob(null);
    setErrorMessage(null);
  };

  return (
    <main className="bg-gray-50/50 min-h-screen py-10 sm:py-14">
      <JsonLd schema={IMAGE_TO_PDF_JSON_LD} />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl mb-6">
        <nav className="flex items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-amber-700 transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link href="/image-tools" className="hover:text-amber-700 transition-colors">
            Image Tools
          </Link>
          <span>/</span>
          <span className="text-amber-700 font-bold">Image to PDF</span>
        </nav>
      </div>

      {/* Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-50 text-amber-800 border border-amber-200 mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Multi-Photo Document Maker</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight leading-tight">
          Convert <span className="text-amber-600 underline decoration-amber-300 underline-offset-4">Images to PDF</span> Online
        </h1>

        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Combine JPG, PNG, WEBP, and GIF pictures into a single organized, professional PDF document. Reorder pages and customize layout instantly.
        </p>

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <span>256-bit TLS Encryption</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-600" />
            <span>Lossless Quality</span>
          </div>
        </div>
      </div>

      {/* Main Workspace Card */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xl overflow-hidden p-6 sm:p-10 transition-all">
          {images.length === 0 && (
            <FileDropzone
              accept="image/*,.jpg,.jpeg,.png,.webp,.gif,.bmp"
              multiple={true}
              buttonText="CHOOSE IMAGES"
              dropText="or drop JPG, PNG, WEBP images here"
              colorScheme="image"
              badgeText="IMAGE"
              onFilesSelected={handleFilesSelected}
            />
          )}

          {images.length > 0 && !convertedBlob && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Header and Add More Button */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {images.length} {images.length === 1 ? "Image" : "Images"} Selected
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">Drag or use arrow buttons to organize page order</p>
                </div>

                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 transition-colors cursor-pointer">
                  <Plus className="w-3.5 h-3.5 text-amber-600" />
                  <span>Add More</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,.jpg,.jpeg,.png,.webp,.gif,.bmp"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) handleFilesSelected(Array.from(e.target.files));
                    }}
                  />
                </label>
              </div>

              {/* Image List */}
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {images.map((img, index) => (
                  <div
                    key={img.id}
                    className="p-3 sm:p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80 flex items-center justify-between gap-3 hover:border-amber-300 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-black flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      {/* Thumbnail */}
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-200 shrink-0 border border-gray-300 relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.previewUrl}
                          alt={img.file.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-gray-900 truncate">{img.file.name}</p>
                        <p className="text-[11px] text-gray-500">
                          {(img.file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>

                    {/* Reorder and Delete Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveUp(index)}
                        disabled={index === 0}
                        title="Move Up"
                        className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <MoveUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDown(index)}
                        disabled={index === images.length - 1}
                        title="Move Down"
                        className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <MoveDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        title="Remove"
                        className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors ml-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Layout Customization Options */}
              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider">
                  <SettingsIcon className="w-4 h-4 text-amber-600" />
                  <span>Page &amp; Layout Settings</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Page Size */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Page Size</label>
                    <select
                      value={pageSize}
                      onChange={(e) => setPageSize(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 shadow-2xs"
                    >
                      <option value="fit">Fit Image (Original)</option>
                      <option value="a4">A4 Standard</option>
                      <option value="letter">US Letter</option>
                    </select>
                  </div>

                  {/* Orientation */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Orientation</label>
                    <select
                      value={orientation}
                      onChange={(e) => setOrientation(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 shadow-2xs"
                    >
                      <option value="auto">Auto Detect</option>
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </div>

                  {/* Margins */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Margins</label>
                    <select
                      value={margin}
                      onChange={(e) => setMargin(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 shadow-2xs"
                    >
                      <option value="none">No Margin</option>
                      <option value="small">Small Margin</option>
                      <option value="large">Large Margin</option>
                    </select>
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

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetAll}
                  disabled={isConverting}
                  className="px-4 py-4 rounded-2xl border border-gray-200 hover:bg-gray-100 text-xs font-bold text-gray-600 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Clear All
                </button>

                <button
                  type="button"
                  onClick={handleConvert}
                  disabled={isConverting}
                  className="flex-1 flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:shadow-xl hover:shadow-amber-500/30 transition-all duration-200 disabled:opacity-60 cursor-pointer"
                >
                  {isConverting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Creating PDF Document...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Convert {images.length} {images.length === 1 ? "Image" : "Images"} to PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Success State */}
          {convertedBlob && (
            <div className="space-y-6 text-center animate-in zoom-in-95 duration-200 py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                  Your PDF Is Ready!
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  Successfully merged {images.length} {images.length === 1 ? "image" : "images"} into a clean PDF document.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 max-w-md mx-auto text-left flex items-center justify-between text-xs text-gray-600">
                <div className="flex items-center gap-2.5 truncate pr-2">
                  <ImageIcon className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-semibold truncate">
                    {images[0]?.file.name.replace(/\.[^/.]+$/, "")}_converted.pdf
                  </span>
                </div>
                <span className="shrink-0 font-mono text-gray-500">
                  {(convertedBlob.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Combined PDF</span>
                </button>

                <button
                  type="button"
                  onClick={resetAll}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-gray-500" />
                  <span>Convert More Images</span>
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
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Lossless Resolution</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Every detail, photo pixel, and color spectrum is preserved with high-DPI resolution without blurring or degradation.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">Zero-Storage Privacy</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Protected by 256-bit TLS encryption. Files are processed in ephemeral memory sessions and never permanently saved to disks.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-2xs hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-gray-900 mb-1.5">All Formats Supported</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Upload JPG, PNG, WEBP, GIF, or BMP files. Easily reorder them and mix formats into a single unified PDF.
            </p>
          </div>
        </div>
      </div>

      {/* How To Steps */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl mb-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 mb-3">
            <Upload className="w-3.5 h-3.5 text-amber-600" />
            <span>Simple Workflow</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            How to Convert Images to PDF in 3 Simple Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-amber-500 text-white font-black text-sm flex items-center justify-center mb-4">
              1
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Select Images</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Drag and drop your photos into the upload zone or choose multiple files from your computer or phone.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-amber-500 text-white font-black text-sm flex items-center justify-center mb-4">
              2
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Reorder &amp; Adjust</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Arrange image order with arrow buttons and pick your preferred page size, orientation, and margin spacing.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 relative">
            <div className="w-8 h-8 rounded-full bg-amber-500 text-white font-black text-sm flex items-center justify-center mb-4">
              3
            </div>
            <h3 className="font-bold text-sm text-gray-900 mb-1">Download Single PDF</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Click Convert to generate your document and download the combined PDF file immediately.
            </p>
          </div>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl mb-16">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <Accordion allowMultiple={false} className="space-y-3">
          <AccordionItem value="faq-1" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-700">
              Which image formats can I convert to PDF?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              We support JPG, JPEG, PNG, WEBP, GIF, BMP, and TIFF images. You can even combine mixed formats together into a single PDF.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-2" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-700">
              Can I rearrange the order of images before generating the PDF?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Yes! Use the Up and Down arrow buttons next to each image thumbnail to arrange your photos in your exact preferred sequence.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-3" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-700">
              Will my images lose quality during the PDF conversion?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              No. Our converter maintains original image resolution, color accuracy, and aspect ratio without aggressive lossy compression.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="faq-4" className="bg-white rounded-2xl border border-gray-200/90 px-6 py-2 shadow-2xs">
            <AccordionTrigger className="text-sm font-bold text-gray-900 hover:text-amber-700">
              Are my uploaded photos stored on your server?
            </AccordionTrigger>
            <AccordionContent className="text-xs text-gray-600 leading-relaxed pt-2">
              Never. Under our strict Zero-Storage Guarantee, your images are handled in ephemeral memory solely during conversion and immediately discarded.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Related Tools */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8 border-b border-gray-200 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-900">Explore More Image Tools</h2>
            <p className="text-xs text-gray-500 mt-1">Edit, merge, slice, and convert your photos seamlessly.</p>
          </div>
          <Link
            href="/image-tools"
            className="text-xs font-bold text-amber-600 hover:text-amber-800 flex items-center gap-1 transition-colors"
          >
            <span>All Image Tools</span>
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
