import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles, FileText, ShieldCheck, CheckCircle2 } from "lucide-react";

export interface PdfToolsBannerProps {
  /** Optional custom image path to display instead of the default interactive mockup */
  imageSrc?: string;
  /** Customizable title */
  title?: string;
  /** Customizable description */
  description?: string;
  /** Button label */
  buttonText?: string;
  /** Button link destination */
  buttonHref?: string;
  className?: string;
}

export function PdfToolsBanner({
  imageSrc = "/images/pdf.webp",
  title = "PDF editing made simple with ApniPDF",
  description = "Experience the speed, simplicity, and security you expect from ApniPDF. Merge, split, compress, convert, and protect your PDF documents with ease.",
  buttonText = "Go to PDF Tools",
  buttonHref = "/merge-pdf",
  className = "",
}: PdfToolsBannerProps) {
  return (
    <section className={`container mx-auto px-4 sm:px-6 lg:px-8 py-12 ${className}`}>
      <div className="rounded-3xl bg-white border border-[#eddcd8] p-8 sm:p-12 shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Visual PDF Document Mockup or User-provided Image */}
          <div className="lg:col-span-6 flex justify-center">
            {imageSrc ? (
              <div className="relative w-full max-w-lg flex items-center justify-center">
                <Image
                  src={imageSrc}
                  alt={title}
                  width={1568}
                  height={1003}
                  className="w-full h-auto object-contain select-none mix-blend-multiply transition-transform duration-300 hover:scale-[1.02]"
                  priority
                />
              </div>
            ) : (
              /* High-fidelity CSS Mockup with transform bounding box & corner handles */
              <div className="relative w-full max-w-md p-6 sm:p-8 flex items-center justify-center">
                {/* Brand Bounding Box Lines with 4 Corner Handles matching reference design */}
                <div className="absolute inset-4 sm:inset-6 border-2 border-[#6e3c2e]/60 rounded-lg pointer-events-none">
                  {/* Top-Left Handle */}
                  <span className="absolute -top-2 -left-2 w-3.5 h-3.5 bg-[#6e3c2e] border-2 border-white shadow-xs rounded-xs" />
                  {/* Top-Right Handle */}
                  <span className="absolute -top-2 -right-2 w-3.5 h-3.5 bg-[#6e3c2e] border-2 border-white shadow-xs rounded-xs" />
                  {/* Bottom-Left Handle */}
                  <span className="absolute -bottom-2 -left-2 w-3.5 h-3.5 bg-[#6e3c2e] border-2 border-white shadow-xs rounded-xs" />
                  {/* Bottom-Right Handle */}
                  <span className="absolute -bottom-2 -right-2 w-3.5 h-3.5 bg-[#6e3c2e] border-2 border-white shadow-xs rounded-xs" />
                </div>

                {/* Overlapping PDF Document Cards Preview */}
                <div className="relative flex items-center justify-center w-full py-4">
                  {/* Card 1: Left Background Document (Merge / Multi-page effect) */}
                  <div className="w-32 h-44 sm:w-36 sm:h-48 rounded-xl bg-gradient-to-t from-gray-100 to-white shadow-md border border-gray-200/80 p-3 transform -translate-x-8 sm:-translate-x-12 opacity-85 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded bg-[#6e3c2e]/10 flex items-center justify-center text-[#6e3c2e]">
                        <FileText className="w-2.5 h-2.5" />
                      </div>
                      <span className="text-[9px] font-bold text-gray-500">Doc_01.pdf</span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 bg-gray-200 rounded-full w-full" />
                      <div className="h-1.5 bg-gray-200 rounded-full w-4/5" />
                      <div className="h-1.5 bg-gray-200 rounded-full w-3/5" />
                    </div>
                    <div className="text-[8px] font-mono text-gray-400">Page 1-5</div>
                  </div>

                  {/* Card 2: Center Main Document (Signed & Protected PDF with logo green shield) */}
                  <div className="relative z-10 w-36 h-52 sm:w-44 sm:h-56 rounded-2xl bg-white shadow-2xl border-2 border-[#eddcd8] p-4 flex flex-col justify-between transform hover:scale-105 transition-transform duration-300">
                    {/* Top Doc Header */}
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                        <div className="flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8]">
                            PDF
                          </span>
                          <span className="text-[10px] font-bold text-gray-800 line-clamp-1">Contract</span>
                        </div>
                        <ShieldCheck className="w-3.5 h-3.5 text-[#2e8016]" />
                      </div>

                      {/* Mockup Lines */}
                      <div className="mt-3 space-y-1.5">
                        <div className="h-1.5 bg-gray-200 rounded-full w-full" />
                        <div className="h-1.5 bg-gray-200 rounded-full w-5/6" />
                        <div className="h-1.5 bg-gray-200 rounded-full w-4/6" />
                        <div className="h-1.5 bg-gray-100 rounded-full w-3/6" />
                      </div>
                    </div>

                    {/* Signature Seal / Security check */}
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[9px] font-bold text-[#2e8016]">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verified</span>
                      </div>
                      <span className="text-[8px] font-mono text-gray-400">100% Secure</span>
                    </div>

                    {/* Floating Pill Badge */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#6e3c2e] text-[9px] font-bold text-white shadow-md flex items-center gap-1 whitespace-nowrap">
                      <Sparkles className="w-2.5 h-2.5 text-[#2e8016]" />
                      <span>Ready to Edit</span>
                    </div>
                  </div>

                  {/* Card 3: Right Background Document (Compressed / Optimized -80%) */}
                  <div className="w-32 h-44 sm:w-36 sm:h-48 rounded-xl bg-gradient-to-b from-white to-[#f2f9f0] shadow-md border border-[#2e8016]/30 p-3 transform translate-x-8 sm:translate-x-12 opacity-85 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-4 h-4 rounded bg-[#2e8016]/10 flex items-center justify-center text-[#2e8016]">
                        <FileText className="w-2.5 h-2.5" />
                      </div>
                      <span className="text-[9px] font-bold text-gray-500">Doc_02.pdf</span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 bg-[#2e8016]/20 rounded-full w-full" />
                      <div className="h-1.5 bg-[#2e8016]/20 rounded-full w-4/5" />
                    </div>
                    <div className="px-1.5 py-0.5 rounded bg-[#2e8016] text-white text-[8px] font-black text-center shadow-2xs">
                      -75% Smaller
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Copy & Call-to-Action */}
          <div className="lg:col-span-6 space-y-4 text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8]">
              <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
              PDF Suite
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#2b2d33] tracking-tight leading-snug">
              {title}
            </h2>

            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              {description}
            </p>

            <div className="pt-2">
              <Link
                href={buttonHref}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-[#6e3c2e] border-2 border-[#6e3c2e] hover:bg-[#6e3c2e] hover:text-white transition-all duration-200 shadow-2xs hover:shadow-md cursor-pointer group"
              >
                <span>{buttonText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PdfToolsBanner;

