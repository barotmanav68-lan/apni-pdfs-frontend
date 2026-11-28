import React from "react";
import Link from "next/link";
import {
  FileQuestion,
  Home,
  ArrowLeft,
  FileText,
  FileEdit,
  Files,
  Scissors,
  ShieldCheck,
  Lock,
  Zap,
} from "lucide-react";

export const metadata = {
  title: "404 - Page Not Found | ApniPDF",
  description:
    "The page you are looking for does not exist, has been removed, or is temporarily unavailable.",
};

const POPULAR_TOOLS = [
  {
    title: "Edit PDF",
    description: "Add text, annotations, shapes, and signatures directly in browser.",
    href: "/edit-pdf",
    icon: FileEdit,
    tag: "PDF",
    tagColor: "bg-[#fbf5f3] text-[#6e3c2e] border-[#eddcd8]",
  },
  {
    title: "Merge PDF",
    description: "Combine multiple PDF documents into one single file in seconds.",
    href: "/merge-pdf",
    icon: Files,
    tag: "PDF",
    tagColor: "bg-[#fbf5f3] text-[#6e3c2e] border-[#eddcd8]",
  },
  {
    title: "Split PDF",
    description: "Separate specific pages or extract chapters into individual PDFs.",
    href: "/split-pdf",
    icon: Scissors,
    tag: "PDF",
    tagColor: "bg-[#fbf5f3] text-[#6e3c2e] border-[#eddcd8]",
  },
  {
    title: "Word Tools",
    description: "Edit, merge, and split Microsoft Word DOCX files with ease.",
    href: "/word-tools",
    icon: FileText,
    tag: "Word",
    tagColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    title: "Excel Tools",
    description: "Edit spreadsheets, combine workbooks, and split Excel sheets.",
    href: "/excel-tools",
    icon: FileText,
    tag: "Excel",
    tagColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    title: "Image Tools",
    description: "Edit, merge, and split JPG, PNG, and WebP graphics effortlessly.",
    href: "/image-tools",
    icon: FileText,
    tag: "Image",
    tagColor: "bg-amber-50 text-amber-800 border-amber-200",
  },
];

export default function NotFound() {
  return (
    <main className="min-h-[80vh] bg-gray-50/50 flex flex-col justify-center py-16 sm:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center">
        {/* 404 Illustration Badge */}
        <div className="inline-flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#fbf5f3] border-2 border-[#eddcd8] text-[#6e3c2e] mb-6 shadow-sm">
          <FileQuestion className="w-12 h-12 sm:w-14 sm:h-14 stroke-[1.75]" />
        </div>

        {/* Status Pill */}
        <div className="inline-block px-3.5 py-1 rounded-full text-xs font-black tracking-widest uppercase bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4">
          Error 404 &bull; Page Not Found
        </div>

        {/* Main Heading */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Lost in the Document Stack?
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-xl mx-auto leading-relaxed">
          The page or file path you requested doesn&apos;t exist, was moved, or the URL might have a typo.
          Don&apos;t worry—your documents are safe and all our tools are ready to work.
        </p>

        {/* Primary Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold text-white bg-[#6e3c2e] hover:bg-[#582f24] shadow-md hover:shadow-lg transition-all duration-200"
          >
            <Home className="w-4 h-4" />
            <span>Return to Homepage</span>
          </Link>
          <Link
            href="/pdf-tools"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold text-gray-800 bg-white border border-gray-200 hover:bg-[#fbf5f3] hover:text-[#6e3c2e] hover:border-[#eddcd8] shadow-xs transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Explore All PDF Tools</span>
          </Link>
        </div>

        {/* Quick Tools Grid */}
        <div className="mt-16 text-left">
          <div className="flex items-center justify-between mb-5 border-b border-gray-200 pb-3">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-gray-500">
              Popular Tools You Might Need
            </h2>
            <Link
              href="/"
              className="text-xs font-bold text-[#6e3c2e] hover:underline"
            >
              View Full Suite &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {POPULAR_TOOLS.map((tool) => {
              const IconComponent = tool.icon;
              return (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="group bg-white p-4 rounded-xl border border-gray-200 hover:border-[#6e3c2e]/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-lg bg-[#fbf5f3] group-hover:bg-[#6e3c2e] flex items-center justify-center transition-colors">
                        <IconComponent className="w-4 h-4 text-[#6e3c2e] group-hover:text-white transition-colors" />
                      </div>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${tool.tagColor}`}
                      >
                        {tool.tag}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#2b2d33] group-hover:text-[#6e3c2e] transition-colors">
                      {tool.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                  <div className="mt-3 text-[11px] font-bold text-[#6e3c2e] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                    <span>Open tool</span>
                    <span>&rarr;</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Zero-Storage Guarantee & Trust Badges */}
        <div className="mt-14 pt-8 border-t border-gray-200 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#2e8016]" />
            <span>256-bit TLS Encryption</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#2e8016]" />
            <span>100% Client-Side Privacy</span>
          </div>
        </div>
      </div>
    </main>
  );
}

