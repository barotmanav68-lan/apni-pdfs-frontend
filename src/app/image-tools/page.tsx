"use client";

import React, { useState } from "react";
import Link from "next/link";
import ToolCard from "@/components/common/ToolCard";
import FileDropzone from "@/components/common/FileDropzone";
import ToolFilterBar from "@/components/common/ToolFilterBar";
import { JsonLd, buildBreadcrumbSchema } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL } from "@/lib/metadata";
import {
  FileText,
  Sparkles,
  ShieldCheck,
  Zap,
  Lock,
} from "lucide-react";

export type ImageCategory = "all" | "optimize" | "convert" | "ai-edit";

export interface ImageToolItem {
  id: string;
  title: string;
  description: string;
  href: string;
  category: "optimize" | "convert" | "ai-edit";
  categoryLabel: string;
  badge?: string;
}

export const IMAGE_TOOLS: ImageToolItem[] = [
  {
    id: "edit-image",
    title: "Edit Image",
    description: "Apply filters, crop, rotate, resize, and fine-tune your photos and graphics directly in the browser.",
    href: "/image",
    category: "ai-edit",
    categoryLabel: "Image Tools",
    badge: "New",
  },
  {
    id: "merge-images",
    title: "Merge Images",
    description: "Combine multiple JPG or PNG images horizontally or vertically into one picture.",
    href: "/merge-images",
    category: "optimize",
    categoryLabel: "Image Tools",
    badge: "Popular",
  },
  {
    id: "split-image",
    title: "Split Image",
    description: "Divide pictures into halves, grid slices, or separate pieces with precision.",
    href: "/split-image",
    category: "optimize",
    categoryLabel: "Image Tools",
  },
  {
    id: "jpg-to-png",
    title: "JPG to PNG",
    description: "Convert lossy JPG images into lossless PNG format with transparent layer support.",
    href: "/jpg-to-png",
    category: "convert",
    categoryLabel: "Convert Images",
    badge: "Essential",
  },
  {
    id: "png-to-jpg",
    title: "PNG to JPG",
    description: "Convert high-resolution PNG images into lightweight JPG format for faster web delivery.",
    href: "/png-to-jpg",
    category: "convert",
    categoryLabel: "Convert Images",
  },
  {
    id: "image-to-webp",
    title: "Image to WebP",
    description: "Convert JPG and PNG photos into modern WebP format for next-gen website speeds.",
    href: "/image-to-webp",
    category: "convert",
    categoryLabel: "Convert Images",
    badge: "Fast Web",
  },
  {
    id: "webp-to-jpg",
    title: "WebP to JPG",
    description: "Convert WebP images back into universally compatible JPG images for legacy viewers.",
    href: "/webp-to-jpg",
    category: "convert",
    categoryLabel: "Convert Images",
  },
  /*
  // Optimize & Resize
  {
    id: "compress-image",
    title: "Compress Image",
    description: "Compress JPG, PNG, WebP, and SVG images with the best balance of file size and visual fidelity.",
    href: "/compress-image",
    category: "optimize",
    categoryLabel: "Optimize & Resize",
    badge: "Popular",
  },
  {
    id: "resize-image",
    title: "Resize Image",
    description: "Resize images by exact pixel dimensions or scale by percentage while maintaining aspect ratio.",
    href: "/resize-image",
    category: "optimize",
    categoryLabel: "Optimize & Resize",
  },
  {
    id: "crop-image",
    title: "Crop Image",
    description: "Crop JPG, PNG, or GIF pictures with visual handles and custom aspect ratio presets.",
    href: "/crop-image",
    category: "optimize",
    categoryLabel: "Optimize & Resize",
  },
  {
    id: "rotate-image",
    title: "Rotate Image",
    description: "Rotate multiple vertical and horizontal pictures simultaneously by 90, 180, or 270 degrees.",
    href: "/rotate-image",
    category: "optimize",
    categoryLabel: "Optimize & Resize",
  },

  // Convert Images — now live above, removed from comment block
  {
    id: "jpg-to-png-commented",
    title: "JPG to PNG",
    description: "Convert lossy JPG images into lossless PNG format with transparent layer support.",
    href: "/jpg-to-png",
    category: "convert",
    categoryLabel: "Convert Images",
    badge: "Essential",
  },
  {
    id: "png-to-jpg",
    title: "PNG to JPG",
    description: "Convert high-resolution PNG images into lightweight JPG format for faster web delivery.",
    href: "/png-to-jpg",
    category: "convert",
    categoryLabel: "Convert Images",
  },
  {
    id: "image-to-webp",
    title: "Image to WebP",
    description: "Convert JPG and PNG photos into modern Google WebP format for next-gen website speeds.",
    href: "/image-to-webp",
    category: "convert",
    categoryLabel: "Convert Images",
    badge: "Fast Web",
  },
  {
    id: "webp-to-jpg",
    title: "WebP to JPG",
    description: "Convert WebP images back into universally compatible JPG images for legacy viewers.",
    href: "/webp-to-jpg",
    category: "convert",
    categoryLabel: "Convert Images",
  },
  {
    id: "jpg-to-pdf",
    title: "Image to PDF",
    description: "Turn single or multiple photos (JPG, PNG, GIF) into an organized, printable PDF document.",
    href: "/jpg-to-pdf",
    category: "convert",
    categoryLabel: "Convert Images",
    badge: "Hot",
  },
  {
    id: "image-to-svg",
    title: "Convert to SVG",
    description: "Vectorize raster photos and logos into scalable infinite-resolution SVG vectors.",
    href: "/image-to-svg",
    category: "convert",
    categoryLabel: "Convert Images",
  },

  // AI & Editing Tools
  {
    id: "remove-background",
    title: "Remove Background",
    description: "Instantly detect and remove photographic backgrounds with AI, leaving crisp transparent PNGs.",
    href: "/remove-background",
    category: "ai-edit",
    categoryLabel: "AI & Editing",
    badge: "AI Powered",
  },
  {
    id: "upscale-image",
    title: "Upscale Image",
    description: "Enlarge low-resolution photos up to 4x with AI super-resolution and edge enhancement.",
    href: "/upscale-image",
    category: "ai-edit",
    categoryLabel: "AI & Editing",
    badge: "AI Powered",
  },
  {
    id: "watermark-image",
    title: "Watermark Image",
    description: "Stamp customized copyright text, seals, or transparent logo graphics over your photos.",
    href: "/watermark-image",
    category: "ai-edit",
    categoryLabel: "AI & Editing",
  },
  */
];

const CATEGORY_TABS = [
  { id: "all", label: "All Image Tools", count: IMAGE_TOOLS.length },
  /*
  {
    id: "optimize",
    label: "Optimize & Resize",
    count: IMAGE_TOOLS.filter((t) => t.category === "optimize").length,
  },
  {
    id: "convert",
    label: "Convert Images",
    count: IMAGE_TOOLS.filter((t) => t.category === "convert").length,
  },
  {
    id: "ai-edit",
    label: "AI & Editing",
    count: IMAGE_TOOLS.filter((t) => t.category === "ai-edit").length,
  },
  */
];

const IMAGE_TOOLS_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Image Tools", path: "/image-tools" },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Image Tools Suite - ${SITE_NAME}`,
    description: "Every tool you need to merge, split, and edit pictures and graphics online 100% free with Zero-Storage Guarantee.",
    url: `${SITE_URL}/image-tools`,
    hasPart: IMAGE_TOOLS.map((tool) => ({
      "@type": "WebApplication",
      name: tool.title,
      description: tool.description,
      url: `${SITE_URL}${tool.href}`,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "All (Web Browser)",
    })),
  },
];

export default function ImageToolsPage() {
  const [activeCategory, setActiveCategory] = useState<ImageCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = IMAGE_TOOLS.filter((tool) => {
    const matchesCategory =
      activeCategory === "all" || tool.category === activeCategory;
    const matchesSearch =
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <main className="flex-1 bg-gray-50/50 min-h-screen pb-20">
      <JsonLd schema={IMAGE_TOOLS_JSON_LD} />
      {/* Breadcrumb Navigation */}
      <div className="border-b border-gray-100 bg-amber-50/30 py-3.5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <Link href="/" className="hover:text-amber-600 transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-amber-600 font-bold">Image Tools</span>
          </nav>
        </div>
      </div>

      {/* Page Hero Header */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200/80 mb-5 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Full-Featured Image Editing &amp; AI Suite</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Every tool you need to work with{" "}
          <span className="text-amber-600 underline decoration-amber-300 underline-offset-4">
            Images
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Compress, resize, crop, remove backgrounds with AI, and convert between JPG, PNG, WebP, and PDF in seconds.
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
            <Zap className="w-4 h-4 text-amber-500" />
            <span>Hardware Accelerated Processing</span>
          </div>
        </div>
      </section>

      {/* Quick Upload Dropzone */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-14 max-w-5xl">
        <FileDropzone
          colorScheme="image"
          accept="image/*"
          multiple={true}
          buttonText="CHOOSE IMAGE FILES"
          dropText="or drop JPG, PNG, WebP, or SVG photos here"
          actionButtonText="Process Images"
        />
      </section>

      {/* Filter and Search Bar Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-8 max-w-6xl">
        <ToolFilterBar
          tabs={CATEGORY_TABS.map((t) => ({ id: t.id, label: t.label, count: t.count }))}
          activeTab={activeCategory}
          onTabChange={(id) => setActiveCategory(id as ImageCategory)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search Image tools (e.g., compress, background)..."
          format="image"
          totalResults={filteredTools.length}
        />
      </section>

      {/* Image Tool Cards Grid */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.id}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                format="image"
                badge={tool.badge}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 p-8 max-w-lg mx-auto shadow-2xs">
            <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-gray-800">No Image tools found</h3>
            <p className="text-xs text-gray-500 mt-1">
              Try searching with another keyword like &quot;compress&quot; or &quot;png&quot;.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

