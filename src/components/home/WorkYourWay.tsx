import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Laptop,
  Smartphone,
  Building2,
  Shield,
  Layers,
  Sparkles,
} from "lucide-react";

export function WorkYourWay() {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
            Seamless Productivity
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight">
            Work your way
          </h2>
          <p className="mt-4 text-base sm:text-lg text-gray-600">
            Whether you&apos;re at your desk, on the move, or managing a team, ApniPDF adapts to your daily workflow.
          </p>
        </div>

        {/* 3 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* 1. Desktop Card */}
          <Link
            href="/desktop"
            className="group flex flex-col justify-between rounded-3xl bg-white border border-gray-200/90 p-5 sm:p-6 shadow-xs hover:shadow-2xl hover:border-[#eddcd8] hover:-translate-y-1.5 transition-all duration-300"
          >
            <div>
              {/* Graphic Preview Area with Logo Brown/Warm Tones */}
              <div className="relative h-60 w-full rounded-2xl bg-gradient-to-br from-[#fbf5f3] via-[#fff8f6] to-[#f4faf2] p-4 pb-0 overflow-hidden border border-[#eddcd8]/60 flex flex-col justify-end">
                {/* Floating Desktop Window Mockup */}
                <div className="w-full bg-white rounded-t-xl shadow-lg border border-gray-200/80 p-3 pb-6 transform group-hover:scale-[1.02] transition-transform duration-300">
                  {/* Window Header */}
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#6e3c2e]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2e8016]" />
                    </div>
                    <span className="text-[10px] font-mono text-gray-400">ApniPDF Desktop</span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#f2f9f0] text-[#2e8016]">
                      Offline
                    </span>
                  </div>

                  {/* Window Content */}
                  <div className="grid grid-cols-12 gap-2.5 mt-2.5 text-[11px]">
                    {/* Left Mini Sidebar */}
                    <div className="col-span-4 bg-gray-50/80 rounded-lg p-2 space-y-1.5 text-gray-600">
                      <div className="flex items-center gap-1 font-semibold text-gray-900 text-[10px] pb-1 border-b border-gray-200/50">
                        <Layers className="w-3 h-3 text-[#6e3c2e]" />
                        <span>Tools</span>
                      </div>
                      <div className="text-[9px] text-[#6e3c2e] font-bold bg-[#fbf5f3] border border-[#eddcd8] px-1.5 py-0.5 rounded">
                        Batch PDF
                      </div>
                      <div className="text-[9px] text-gray-500 px-1.5">Word &amp; Excel</div>
                      <div className="text-[9px] text-gray-500 px-1.5">Image Tools</div>
                    </div>

                    {/* Right Workspace Preview */}
                    <div className="col-span-8 bg-gray-50/50 rounded-lg p-2.5 border border-dashed border-gray-200">
                      <div className="text-[11px] font-bold text-gray-800 line-clamp-1">
                        Exclusivity agreement.pdf
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-[9px] text-gray-500">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2e8016]" />
                        <span>Ready • No internet required</span>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between pt-1 border-t border-gray-100">
                        <span className="text-[9px] font-mono text-gray-400">2.4 MB</span>
                        <span className="text-[9px] font-bold text-white bg-[#6e3c2e] px-2 py-0.5 rounded shadow-xs">
                          Convert
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Text Info */}
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="p-1.5 rounded-lg bg-[#fbf5f3] text-[#6e3c2e]">
                    <Laptop className="w-4 h-4" />
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#6e3c2e] transition-colors">
                    Work offline with Desktop
                  </h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Batch edit and manage PDF, Word, Excel, and images locally with zero internet dependency and no file size limits.
                </p>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">Windows</span>
                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">macOS</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-700 group-hover:bg-[#6e3c2e] group-hover:text-white group-hover:border-[#6e3c2e] transition-all duration-200">
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>
          </Link>

          {/* 2. Mobile Card */}
          <Link
            href="/mobile"
            className="group flex flex-col justify-between rounded-3xl bg-white border border-gray-200/90 p-5 sm:p-6 shadow-xs hover:shadow-2xl hover:border-[#2e8016]/30 hover:-translate-y-1.5 transition-all duration-300"
          >
            <div>
              {/* Graphic Preview Area with Logo Green Accents */}
              <div className="relative h-60 w-full rounded-2xl bg-gradient-to-br from-[#f2f9f0] via-[#f8fcf7] to-amber-50/40 p-4 pb-0 overflow-hidden border border-[#2e8016]/20 flex justify-center items-end">
                {/* Smartphone Device Frame */}
                <div className="w-44 bg-white rounded-t-2xl shadow-xl border-x-2 border-t-2 border-gray-800/10 p-2.5 pb-8 transform group-hover:scale-[1.03] transition-transform duration-300">
                  {/* Phone Speaker / Dynamic Island */}
                  <div className="w-14 h-3 bg-gray-900 rounded-full mx-auto mb-2 flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-700" />
                  </div>

                  {/* Phone Screen Mockup */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[9px] text-gray-400 font-mono">
                      <span>9:41</span>
                      <div className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2e8016]" />
                        <span>5G</span>
                      </div>
                    </div>

                    <div className="p-2 rounded-lg bg-[#f2f9f0] border border-[#2e8016]/30">
                      <div className="text-[10px] font-bold text-gray-900 line-clamp-1">
                        Modern Architecture
                      </div>
                      <div className="mt-1 h-14 bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center text-[9px] text-gray-600 font-semibold">
                        Image Preview
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[8px] text-gray-500">
                        <span className="font-semibold text-[#2e8016]">Page 1 of 4</span>
                        <span className="bg-[#2e8016] text-white font-bold px-1.5 py-0.5 rounded">
                          Signed
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Text Info */}
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="p-1.5 rounded-lg bg-[#f2f9f0] text-[#2e8016]">
                    <Smartphone className="w-4 h-4" />
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#2e8016] transition-colors">
                    On-the-go with Mobile
                  </h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Your favorite tools right in your pocket. Convert, scan documents, sign contracts, and crop images anytime, anywhere.
                </p>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">iOS</span>
                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">Android</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-700 group-hover:bg-[#2e8016] group-hover:text-white group-hover:border-[#2e8016] transition-all duration-200">
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>
          </Link>

          {/* 3. Business & Developer Card */}
          <Link
            href="/business"
            className="group flex flex-col justify-between rounded-3xl bg-white border border-gray-200/90 p-5 sm:p-6 shadow-xs hover:shadow-2xl hover:border-indigo-200 hover:-translate-y-1.5 transition-all duration-300"
          >
            <div>
              {/* Graphic Preview Area */}
              <div className="relative h-60 w-full rounded-2xl bg-gradient-to-br from-indigo-100/70 via-blue-50/50 to-violet-50/40 p-4 pb-0 overflow-hidden border border-indigo-100/50 flex flex-col justify-end">
                {/* Team Avatars Bar */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center -space-x-2">
                    <span className="w-6 h-6 rounded-full bg-[#6e3c2e] border-2 border-white flex items-center justify-center text-[9px] font-bold text-white shadow-xs">
                      JD
                    </span>
                    <span className="w-6 h-6 rounded-full bg-[#2e8016] border-2 border-white flex items-center justify-center text-[9px] font-bold text-white shadow-xs">
                      AS
                    </span>
                    <span className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center text-[9px] font-bold text-white shadow-xs">
                      RK
                    </span>
                    <span className="w-6 h-6 rounded-full bg-[#2b2d33] border-2 border-white flex items-center justify-center text-[9px] font-bold text-white shadow-xs">
                      +5
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#2e8016] bg-white/95 px-2 py-0.5 rounded-full border border-gray-200 shadow-xs flex items-center gap-1">
                    <Shield className="w-3 h-3 text-[#2e8016]" />
                    Enterprise
                  </span>
                </div>

                {/* Dark Code Terminal Mockup */}
                <div className="w-full bg-gray-900 rounded-t-xl shadow-xl border border-gray-800 p-3 pb-5 text-gray-200 font-mono text-[10px] transform group-hover:scale-[1.02] transition-transform duration-300">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#6e3c2e]" />
                      <span className="w-2 h-2 rounded-full bg-yellow-500" />
                      <span className="w-2 h-2 rounded-full bg-[#2e8016]" />
                    </div>
                    <span className="text-[9px] text-gray-400">POST /api/v1/convert</span>
                  </div>
                  <div className="mt-2 space-y-0.5 text-[9px]">
                    <p className="text-gray-400">
                      <span className="text-pink-400">&quot;format&quot;</span>: <span className="text-emerald-400">&quot;pdf-to-docx&quot;</span>,
                    </p>
                    <p className="text-gray-400">
                      <span className="text-pink-400">&quot;batch&quot;</span>: <span className="text-amber-400">true</span>,
                    </p>
                    <p className="text-gray-400">
                      <span className="text-pink-400">&quot;status&quot;</span>: <span className="text-blue-400">&quot;200_OK&quot;</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Text Info */}
              <div className="mt-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                    Built for business
                  </h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Automate document management at scale, onboard teams effortlessly, and connect through high-throughput REST APIs.
                </p>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">REST API</span>
                <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">Team SSO</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all duration-200">
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default WorkYourWay;
