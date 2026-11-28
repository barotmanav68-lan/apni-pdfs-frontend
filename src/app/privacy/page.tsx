import React from "react";
import Link from "next/link";
import { JsonLd, buildBreadcrumbSchema } from "@/lib/jsonld";
import { SITE_NAME, SITE_URL } from "@/lib/metadata";
import {
  ShieldCheck,
  Lock,
  Eye,
  Mail,
  Sparkles,
  ArrowRight,
  Globe,
} from "lucide-react";

export const metadata = {
  title: "Privacy Policy - ApniPDF",
  description:
    "Privacy Policy for ApniPDF. Compliant with Google AdSense, GDPR, and CCPA. Read about our zero-storage file privacy guarantee.",
};

const PRIVACY_JSON_LD = [
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy" },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Privacy Policy - ${SITE_NAME}`,
    description: "Privacy Policy and Zero-Storage Guarantee for ApniPDF document processing.",
    url: `${SITE_URL}/privacy`,
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={PRIVACY_JSON_LD} />
      {/* BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link href="/" className="hover:text-[#6e3c2e] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#6e3c2e] font-bold">Privacy Policy</span>
          </nav>
        </div>
      </div>

      {/* HEADER SECTION */}
      <section className="bg-white border-b border-gray-200 py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4 shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-[#2e8016]" />
            <span>Compliance &amp; Data Security</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
            Privacy Policy
          </h1>

          <p className="mt-3 text-xs sm:text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Effective Date: October 26, 2026 &bull; Compliant with Google AdSense, GDPR &amp; CCPA
          </p>

          <p className="mt-4 text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
            At ApniPDFs (accessible at{" "}
            <a
              href="https://apnipdfs.com"
              className="text-[#6e3c2e] font-bold hover:underline"
            >
              https://apnipdfs.com
            </a>
            ), your privacy is one of our utmost priorities. This comprehensive Privacy Policy document outlines the types of information that are collected, recorded, and processed by ApniPDFs, as well as our strict document protection policies and advertising compliance disclosures.
          </p>

          {/* Quick Highlight Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto mt-8 pt-6 border-t border-gray-100 text-left">
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <Lock className="w-4 h-4 text-[#6e3c2e] mb-1.5" />
              <p className="text-xs font-bold text-gray-900">Zero Retention</p>
              <p className="text-[11px] text-gray-500">Files never stored on disk</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <Eye className="w-4 h-4 text-[#2e8016] mb-1.5" />
              <p className="text-xs font-bold text-gray-900">No Data Mining</p>
              <p className="text-[11px] text-gray-500">Zero AI parsing or parsing</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <Globe className="w-4 h-4 text-blue-600 mb-1.5" />
              <p className="text-xs font-bold text-gray-900">GDPR &amp; CCPA</p>
              <p className="text-[11px] text-gray-500">Full consumer protection</p>
            </div>
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
              <Sparkles className="w-4 h-4 text-amber-500 mb-1.5" />
              <p className="text-xs font-bold text-gray-900">No Account</p>
              <p className="text-[11px] text-gray-500">No passwords or emails</p>
            </div>
          </div>
        </div>
      </section>

      {/* POLICY CONTENT SECTION */}
      <section className="py-14 sm:py-18">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="bg-white rounded-3xl border border-gray-200 p-6 sm:p-12 shadow-sm space-y-12 text-gray-700 leading-relaxed text-sm sm:text-base">
            
            {/* 1. Zero-Storage Document & File Privacy Guarantee */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#6e3c2e] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  1
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Zero-Storage Document &amp; File Privacy Guarantee
                </h2>
              </div>

              <p className="text-gray-600">
                The cornerstone of ApniPDFs is privacy by architecture. Unlike traditional online converters that upload your confidential files to remote databases:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-[#6e3c2e] mb-1.5">
                    Client-Side Processing
                  </h3>
                  <p className="text-xs text-gray-600 leading-normal">
                    Whenever technically supported (including PDF viewing, splitting, image manipulations, and spreadsheet operations), file processing is conducted directly inside your web browser using HTML5 Canvas, WebAssembly, and local JavaScript libraries.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-[#2e8016] mb-1.5">
                    No File Retention
                  </h3>
                  <p className="text-xs text-gray-600 leading-normal">
                    We do not store, view, archive, or replicate your documents, spreadsheets, or images. Your uploaded files never touch persistent disk storage.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-blue-600 mb-1.5">
                    Ephemeral Server Pipelines
                  </h3>
                  <p className="text-xs text-gray-600 leading-normal">
                    If an advanced conversion task requires temporary server-assisted rendering, the file is handled exclusively in ephemeral RAM and instantly purged immediately after the output is downloaded or the connection closes.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-purple-600 mb-1.5">
                    No Data Mining
                  </h3>
                  <p className="text-xs text-gray-600 leading-normal">
                    We do not inspect, parse, or train machine learning algorithms on the contents of your documents.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Google AdSense & Third-Party Advertising Disclosure */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#2e8016] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  2
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Google AdSense &amp; Third-Party Advertising Disclosure
                </h2>
              </div>

              <p className="text-gray-600">
                This disclosure is provided in accordance with Google Publisher Policies. We utilize Google AdSense to display advertisements on our website to support our free document utility tools.
              </p>

              <ul className="space-y-3 pl-1 text-sm text-gray-600">
                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2e8016] mt-2 shrink-0" />
                  <div>
                    <strong className="text-gray-900 font-bold">Google as a Third-Party Vendor:</strong>{" "}
                    Google is a third-party vendor that uses cookies (including the DoubleClick cookie) to serve advertisements on ApniPDFs based on a user&apos;s prior visits to our website and other websites across the Internet.
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2e8016] mt-2 shrink-0" />
                  <div>
                    <strong className="text-gray-900 font-bold">DoubleClick Cookie:</strong>{" "}
                    Google&apos;s use of advertising cookies enables it and its partner network to serve personalized advertisements to our users based on their browsing activity across websites.
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2e8016] mt-2 shrink-0" />
                  <div>
                    <strong className="text-gray-900 font-bold">User Opt-Out Choices:</strong>{" "}
                    Users may opt out of personalized advertising at any time by visiting the{" "}
                    <a
                      href="https://adssettings.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6e3c2e] font-bold underline hover:text-[#593024]"
                    >
                      Google Ads Settings
                    </a>{" "}
                    page. Alternatively, you can opt out of third-party vendor cookies for personalized advertising by visiting{" "}
                    <a
                      href="https://www.aboutads.info/choices/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#6e3c2e] font-bold underline hover:text-[#593024]"
                    >
                      AboutAds.info Choices
                    </a>
                    .
                  </div>
                </li>
              </ul>
            </div>

            {/* 3. Cookies and Web Beacons */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#6e3c2e] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  3
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Cookies and Web Beacons
                </h2>
              </div>

              <p className="text-gray-600">
                Like most modern websites, ApniPDFs uses cookies and local browser storage. These are used to store basic user preferences, maintain session state (such as active editor view settings), and optimize web performance.
              </p>

              <p className="text-gray-600 text-sm">
                Third-party ad servers or ad networks use technologies like cookies, JavaScript, or Web Beacons that are used in their respective advertisements and links that appear on ApniPDFs. They automatically receive your IP address when this occurs. These technologies are used to measure the effectiveness of their advertising campaigns and/or to personalize the advertising content that you see. Note that ApniPDFs has no access to or control over these cookies used by third-party advertisers.
              </p>
            </div>

            {/* 4. Information We Collect */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#2e8016] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  4
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Information We Collect
                </h2>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <h3 className="font-bold text-gray-900 text-sm mb-1">No Account Required</h3>
                  <p className="text-xs text-gray-600">
                    ApniPDFs does not require registration, login, phone numbers, or credit card details to access any document conversion or editing utilities.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <h3 className="font-bold text-gray-900 text-sm mb-1">Log Data</h3>
                  <p className="text-xs text-gray-600">
                    In line with standard hosting practices, server logs may record your IP address, browser user-agent, operating system, timestamp, and referring URLs. This statistical information is strictly used for site security, detecting DDoS threats, and performance analytics.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <h3 className="font-bold text-gray-900 text-sm mb-1">Contact Communication</h3>
                  <p className="text-xs text-gray-600">
                    If you voluntarily reach out via our contact form or direct email, we retain your email address and message contents solely to address your support query or feedback.
                  </p>
                </div>
              </div>
            </div>

            {/* 5. CCPA & GDPR Privacy Rights */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#6e3c2e] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  5
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  CCPA &amp; GDPR Privacy Rights
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-blue-600 mb-2">
                    GDPR (European Union)
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Users residing in the EEA are entitled to rights including access, rectification, erasure, restriction of processing, data portability, and objection to processing. Because we do not store personal profiles or user files, there is no personal data record to retrieve or erase beyond standard temporary logs.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-emerald-600 mb-2">
                    CCPA / CPRA (California Residents)
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Under the California Consumer Privacy Act, consumers have the right to request disclosure of categories of personal information collected, request deletion, and opt-out of the &ldquo;sale&rdquo; or &ldquo;sharing&rdquo; of personal data. ApniPDFs does not sell personal information.
                  </p>
                </div>
              </div>
            </div>

            {/* 6. Children's Information */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#2e8016] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  6
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Children&apos;s Information
                </h2>
              </div>

              <p className="text-gray-600 text-sm">
                Protecting children while using the internet is an imperative duty. ApniPDFs does not knowingly collect any Personal Identifiable Information from children under the age of 13. If you believe your child provided personal information on our website, we strongly encourage you to contact us immediately, and we will promptly remove such information from our records.
              </p>
            </div>

            {/* 7. Contacting the Privacy Officer */}
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
                <span className="w-8 h-8 rounded-lg bg-[#6e3c2e] text-white flex items-center justify-center font-bold text-sm shrink-0">
                  7
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#2b2d33] tracking-tight">
                  Contacting the Privacy Officer
                </h2>
              </div>

              <p className="text-gray-600 text-sm">
                If you have questions, inquiries, or suggestions regarding our Privacy Policy or data handling protocols, please reach out directly:
              </p>

              <div className="p-6 rounded-2xl bg-[#0e111a] border border-gray-800 text-white space-y-3">
                <div className="flex items-center gap-2 text-[#e5a00d] font-bold text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>ApniPDFs Legal &amp; Privacy Team</span>
                </div>
                <h3 className="text-base font-bold text-white">
                  Official Correspondence &amp; Inquiries
                </h3>
                <p className="text-xs text-gray-400">
                  Gujarat, India &bull; Direct leadership contact:
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs">
                  <a
                    href="mailto:barotmanav68@gmail.com"
                    className="flex items-center gap-1.5 text-indigo-400 hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>barotmanav68@gmail.com</span>
                  </a>
                  <a
                    href="mailto:dev300036@gmail.com"
                    className="flex items-center gap-1.5 text-cyan-400 hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>dev300036@gmail.com</span>
                  </a>
                  <Link
                    href="/contact"
                    className="flex items-center gap-1 text-gray-300 hover:text-[#e5a00d] font-bold transition-colors ml-auto"
                  >
                    <span>Contact Page</span>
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
