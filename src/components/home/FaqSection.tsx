"use client";

import React, { useState } from "react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/Accordion";
import {
  HelpCircle,
  ShieldCheck,
  FileText,
  Zap,
  Search,
} from "lucide-react";
import { FAQ_DATA, type FaqItem } from "@/data/faq";
export { FAQ_DATA, type FaqItem };

export function FaqSection({ className = "" }: { className?: string }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredFaqs = FAQ_DATA.filter((item) => {
    const matchesCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section className={`py-16 sm:py-24 bg-gray-50/50 ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-[#2e8016]" />
            Frequently Asked Questions
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight">
            Have questions? We have answers.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Everything you need to know about ApniPDF tools, privacy guarantees, and supported file formats.
          </p>

          {/* Search Input */}
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g. security, limits, Word, free)..."
              className="w-full pl-11 pr-4 py-3 rounded-full text-sm bg-white border border-gray-200 focus:border-[#6e3c2e] focus:outline-hidden focus:ring-2 focus:ring-[#6e3c2e]/10 shadow-xs transition-all text-gray-800 placeholder-gray-400"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {[
              { id: "all", label: "All Questions" },
              { id: "general", label: "General & Free" },
              { id: "security", label: "Security & Privacy" },
              { id: "tools", label: "Tools & Formats" },
              { id: "offline", label: "Offline & Desktop" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === tab.id
                    ? "bg-[#6e3c2e] text-white shadow-xs"
                    : "bg-white text-gray-700 hover:text-[#6e3c2e] hover:border-[#eddcd8] border border-gray-200 shadow-2xs"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Accordion Component */}
        {filteredFaqs.length > 0 ? (
          <Accordion defaultValue={["free-usage"]} allowMultiple={false}>
            {filteredFaqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger
                  icon={
                    faq.category === "security" ? (
                      <ShieldCheck className="w-5 h-5 text-[#2e8016] shrink-0" />
                    ) : faq.category === "tools" ? (
                      <FileText className="w-5 h-5 text-blue-600 shrink-0" />
                    ) : faq.category === "offline" ? (
                      <Zap className="w-5 h-5 text-[#6e3c2e] shrink-0" />
                    ) : (
                      <HelpCircle className="w-5 h-5 text-[#6e3c2e] shrink-0" />
                    )
                  }
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>{faq.question}</span>
                    {faq.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f2f9f0] text-[#2e8016] border border-[#d4ecd0]">
                        {faq.badge}
                      </span>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <p>{faq.answer}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 p-8">
            <HelpCircle className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-gray-800">No matching questions found</h3>
            <p className="text-xs text-gray-500 mt-1">
              Try searching with different keywords like &quot;free&quot;, &quot;security&quot;, or &quot;limits&quot;.
            </p>
          </div>
        )}

        {/* Still Have Questions Box */}
        <div className="mt-14 p-6 sm:p-8 rounded-3xl bg-white border border-[#eddcd8] shadow-xs text-center flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left space-y-1">
            <h3 className="text-lg font-bold text-gray-900">Still have questions?</h3>
            <p className="text-xs sm:text-sm text-gray-600">
              Can&apos;t find what you&apos;re looking for? Reach out to our 24/7 support team.
            </p>
          </div>
          <a
            href="/contact"
            className="shrink-0 px-6 py-2.5 rounded-full text-xs font-bold text-[#6e3c2e] border-2 border-[#6e3c2e] hover:bg-[#6e3c2e] hover:text-white transition-all duration-200"
          >
            Contact Support
          </a>
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
