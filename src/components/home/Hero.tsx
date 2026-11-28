import React from "react";
import { Sparkles, ShieldCheck, Zap, Layers } from "lucide-react";

export default function Hero() {
  return (
    <section className="container mx-auto px-4 pt-12 sm:pt-16 pb-6 text-center">
      {/* Brand Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-6 shadow-2xs">
        <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
        <span>100% Free Online Document Suite</span>
      </div>

      {/* Main Title matching logo colors: PDF (#6e3c2e brown) and accents */}
      <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight max-w-4xl mx-auto">
        Every tool you need for{" "}
        <span className="text-[#6e3c2e] underline decoration-[#2e8016]/40 underline-offset-4">
          PDF
        </span>
        , <span className="text-blue-600">Word</span>,{" "}
        <span className="text-[#2e8016]">Excel</span> &amp;{" "}
        <span className="text-amber-600">Images</span>
      </h1>

      <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
        All the tools you need to convert, compress, and edit your documents and images in one place. 100% free and easy to use.
      </p>

      {/* Trust Badges in logo green and brown */}
      <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#2e8016]" />
          <span>Private &amp; Secure</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-[#6e3c2e]" />
          <span>Lightning Fast</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-blue-600" />
          <span>Multi-Format Ready</span>
        </div>
      </div>
    </section>
  );
}
