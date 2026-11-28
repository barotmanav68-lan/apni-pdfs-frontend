import React from "react";
import Link from "next/link";
import { JsonLd, buildBreadcrumbSchema } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL } from "@/lib/metadata";
import {
  ShieldCheck,
  Mail,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Scale,
  CheckCircle2,
} from "lucide-react";

export const metadata = {
  title: "Terms of Service - ApniPDF",
  description:
    "Terms of Service and User Guidelines for ApniPDF. Read about acceptable use, intellectual property, file backups, and limitations of liability.",
};

const TERMS_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Terms of Service", path: "/terms" },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Terms of Service - ${SITE_NAME}`,
    description: "Terms of Service and acceptable use agreement for ApniPDF tools.",
    url: `${SITE_URL}/terms`,
  },
];

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={TERMS_JSON_LD} />
      {/* BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link href="/" className="hover:text-[#6e3c2e] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#6e3c2e] font-bold">Terms of Service</span>
          </nav>
        </div>
      </div>

      {/* HEADER SECTION */}
      <section className="bg-white border-b border-gray-200 py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4 shadow-2xs">
            <Scale className="w-4 h-4 text-[#2e8016]" />
            <span>Standard Terms &amp; User Guidelines</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
            Terms of Service
          </h1>

          <p className="mt-3 text-xs sm:text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Last Updated: October 26, 2026 &bull; Standard Terms &amp; User Guidelines
          </p>

          <p className="mt-4 text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Welcome to ApniPDFs. By accessing, browsing, or using any service, tool, or feature provided on our website (
            <a
              href="https://apnipdfs.com"
              className="text-[#6e3c2e] font-bold hover:underline"
            >
              https://apnipdfs.com
            </a>
            ), you acknowledge that you have read, understood, and agree to be bound by the following terms and conditions. If you do not agree with any part of these terms, please immediately cease using our services.
          </p>

          {/* Quick Highlight Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto mt-8 pt-6 border-t border-gray-100 text-left">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <CheckCircle2 className="w-4 h-4 text-[#2e8016] mb-1.5" />
              <p className="text-xs font-bold text-gray-900">100% Your Content</p>
              <p className="text-[11px] text-gray-500">Zero rights claimed on files</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <Sparkles className="w-4 h-4 text-amber-500 mb-1.5" />
              <p className="text-xs font-bold text-gray-900">Free Access</p>
              <p className="text-[11px] text-gray-500">No forced subscriptions</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <ShieldCheck className="w-4 h-4 text-[#6e3c2e] mb-1.5" />
              <p className="text-xs font-bold text-gray-900">Lawful Use</p>
              <p className="text-[11px] text-gray-500">No malicious or bot abuse</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <AlertTriangle className="w-4 h-4 text-red-500 mb-1.5" />
              <p className="text-xs font-bold text-gray-900">Keep Backups</p>
              <p className="text-[11px] text-gray-500">Preserve original copies</p>
            </div>
          </div>
        </div>
      </section>

      {/* TERMS CONTENT SECTION */}
      <section className="py-14 sm:py-18">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-12 shadow-sm space-y-12 text-gray-700 leading-relaxed text-sm sm:text-base">
            
            {/* 1. Purpose and Scope of Services */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#6e3c2e] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  1
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Purpose and Scope of Services
                </h2>
              </div>

              <p className="text-gray-600">
                ApniPDFs provides web-based utilities for viewing, converting, editing, splitting, merging, and formatting digital files (including PDFs, Word documents, Excel spreadsheets, and images).
              </p>

              <ul className="space-y-2.5 pl-1 text-sm text-gray-600">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6e3c2e] mt-2 shrink-0" />
                  <span>Our tools are delivered without mandatory user account creation or subscription fees.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6e3c2e] mt-2 shrink-0" />
                  <span>Features are executed client-side inside the browser or via automated, temporary conversion pipelines that do not maintain permanent file storage.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6e3c2e] mt-2 shrink-0" />
                  <span>We reserve the right to modify, suspend, or enhance any tool or capability without prior notice.</span>
                </li>
              </ul>
            </div>

            {/* 2. Acceptable Use and User Responsibilities */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#2e8016] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  2
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Acceptable Use and User Responsibilities
                </h2>
              </div>

              <p className="text-gray-600">
                You agree to use ApniPDFs only for lawful purposes. You represent and warrant that:
              </p>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-gray-900 mb-1">
                    Ownership &amp; Legal Authorization
                  </h3>
                  <p className="text-xs text-gray-600 leading-normal">
                    You possess the legal right, ownership, or authorized license to upload, modify, convert, and download any files you process through our services.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-gray-900 mb-1">
                    Intellectual Property Respect
                  </h3>
                  <p className="text-xs text-gray-600 leading-normal">
                    You will not process materials that infringe upon any patent, trademark, trade secret, copyright, or other proprietary rights of any third party.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-gray-900 mb-1">
                    System Integrity &amp; Security
                  </h3>
                  <p className="text-xs text-gray-600 leading-normal">
                    You will not introduce viruses, malware, trojans, malicious scripts, or attempt to overwhelm or disrupt our website infrastructure or server APIs.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-gray-900 mb-1">
                    No Automated Bot Scraping
                  </h3>
                  <p className="text-xs text-gray-600 leading-normal">
                    You will not scrape, reverse engineer, or programmatically abuse our endpoints with automated bots or distributed denial of service tactics.
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Intellectual Property Rights */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#6e3c2e] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  3
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Intellectual Property Rights
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-[#2e8016]" />
                    <h3 className="font-bold text-sm text-[#2e8016]">Your Content</h3>
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed">
                    We claim no intellectual property rights or ownership over the documents, spreadsheets, images, or audio clips you process through our tools. Your content remains 100% your own.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="w-4 h-4 text-[#6e3c2e]" />
                    <h3 className="font-bold text-sm text-gray-900">Our Platform</h3>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    All website designs, branding, logos, software algorithms, UI layouts, visual styling, icons, and text are the exclusive intellectual property of ApniPDFs and protected by applicable copyright and trademark legislation.
                  </p>
                </div>
              </div>
            </div>

            {/* 4. Disclaimer of Warranties & File Backups */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#2e8016] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  4
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Disclaimer of Warranties &amp; File Backups
                </h2>
              </div>

              <p className="text-gray-600 text-sm">
                The services and utilities on ApniPDFs are provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties of any kind, whether express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, or non-infringement.
              </p>

              <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-xs uppercase tracking-wider text-amber-900 mb-1">
                    Mandatory Backup Notice
                  </h3>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Because file conversions and format changes can result in layout variations or unexpected data rendering, you must always preserve original backup copies of your files before executing splits, merges, or conversions.
                  </p>
                </div>
              </div>
            </div>

            {/* 5. Limitation of Liability */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#6e3c2e] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  5
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Limitation of Liability
                </h2>
              </div>

              <p className="text-gray-600 text-sm">
                In no event shall ApniPDFs, its creators, operators, contributors, or affiliates be liable for any direct, indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data corruption, business interruption, or system downtime arising out of or in connection with the use or inability to use our tools.
              </p>
            </div>

            {/* 6. Advertisements and External Links */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#2e8016] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  6
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Advertisements and External Links
                </h2>
              </div>

              <p className="text-gray-600 text-sm">
                ApniPDFs displays advertising units served by third-party ad networks (including Google AdSense) and may contain links to third-party websites or services. We do not endorse, control, or assume liability for the content, privacy practices, or goods offered by third-party advertisers or external websites.
              </p>
            </div>

            {/* 7. Contact and Inquiries */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#6e3c2e] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  7
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Contact and Inquiries
                </h2>
              </div>

              <p className="text-gray-600 text-sm">
                If you have any questions or require legal clarification regarding these Terms of Service, please contact our administrative team:
              </p>

              <div className="p-6 rounded-2xl bg-[#0e111a] border border-gray-800 text-white space-y-3">
                <div className="flex items-center gap-2 text-[#e5a00d] font-bold text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>ApniPDFs Legal Team</span>
                </div>
                <h3 className="text-base font-bold text-white">
                  Administrative &amp; Terms Support
                </h3>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
                  <a
                    href="mailto:barotmanav68@gmail.com"
                    className="flex items-center gap-1.5 text-indigo-400 hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>barotmanav68@gmail.com</span>
                  </a>
                  <Link
                    href="/contact"
                    className="flex items-center gap-1 text-gray-300 hover:text-[#e5a00d] font-bold transition-colors ml-auto"
                  >
                    <span>Contact Support Page</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
