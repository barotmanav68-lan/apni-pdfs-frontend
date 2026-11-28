import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import TrustBanner from "@/components/common/TrustBanner";

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function XIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/apnipdfs?mdxt=eGU0eGEybXJyaTZx",
    icon: InstagramIcon,
    hoverBg: "hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-500 hover:to-purple-600 hover:text-white",
    hoverColor: "hover:text-pink-600",
  },
  {
    name: "X (Twitter)",
    href: "https://x.com/Manavip4",
    icon: XIcon,
    hoverBg: "hover:bg-black hover:text-white",
    hoverColor: "hover:text-gray-900",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/19ZBXDXESf/",
    icon: FacebookIcon,
    hoverBg: "hover:bg-[#1877F2] hover:text-white",
    hoverColor: "hover:text-[#1877F2]",
  },
] as const;

const FOOTER_COLUMNS = [
  {
    title: "PDF TOOLS",
    accent: "text-[#6e3c2e]",
    items: [
      { name: "Edit PDF", href: "/edit-pdf" },
      { name: "Merge PDF", href: "/merge-pdf" },
      { name: "Split PDF", href: "/split-pdf" },
      { name: "All PDF Tools", href: "/pdf-tools" },
      /*
      { name: "Compress PDF", href: "/compress-pdf" },
      { name: "PDF to Word", href: "/pdf-to-word" },
      { name: "PDF to Excel", href: "/pdf-to-excel" },
      { name: "Protect PDF", href: "/protect-pdf" },
      { name: "Unlock PDF", href: "/unlock-pdf" },
      */
    ],
  },
  {
    title: "WORD TOOLS",
    accent: "text-blue-600",
    items: [
      { name: "Edit Word", href: "/edit-word" },
      { name: "Merge Word", href: "/merge-word" },
      { name: "Split Word", href: "/split-word" },
      /*
      { name: "All Word Tools", href: "/word-tools" },
      { name: "Word to PDF", href: "/word-to-pdf" },
      { name: "PDF to Word", href: "/pdf-to-word" },
      { name: "Word to JPG", href: "/word-to-jpg" },
      { name: "Compress Word", href: "/compress-word" },
      { name: "Protect Word", href: "/protect-word" },
      */
    ],
  },
  {
    title: "EXCEL TOOLS",
    accent: "text-[#2e8016]",
    items: [
      { name: "Edit Spreadsheet", href: "/excel" },
      { name: "Merge Sheets", href: "/merge-excel" },
      { name: "Split Sheets", href: "/split-excel" },
      /*
      { name: "All Excel Tools", href: "/excel-tools" },
      { name: "Excel to PDF", href: "/excel-to-pdf" },
      { name: "PDF to Excel", href: "/pdf-to-excel" },
      { name: "Excel to CSV", href: "/excel-to-csv" },
      { name: "CSV to Excel", href: "/csv-to-excel" },
      { name: "Compress Excel", href: "/compress-excel" },
      */
    ],
  },
  {
    title: "IMAGE TOOLS",
    accent: "text-amber-600",
    items: [
      { name: "Edit Image", href: "/image" },
      { name: "Merge Images", href: "/merge-images" },
      { name: "Split Image", href: "/split-image" },
      /*
      { name: "All Image Tools", href: "/image-tools" },
      { name: "Compress Image", href: "/compress-image" },
      { name: "Resize Image", href: "/resize-image" },
      { name: "Crop Image", href: "/crop-image" },
      { name: "Remove Background", href: "/remove-background" },
      { name: "Image to PDF", href: "/jpg-to-pdf" },
      { name: "Convert Format", href: "/jpg-to-png" },
      */
    ],
  },
  /*
  {
    title: "CONVERT TOOLS",
    accent: "text-indigo-600",
    items: [
      { name: "All Converters", href: "/convert-tools" },
      { name: "Word to PDF", href: "/word-to-pdf" },
      { name: "Excel to PDF", href: "/excel-to-pdf" },
      { name: "PowerPoint to PDF", href: "/powerpoint-to-pdf" },
      { name: "HTML to PDF", href: "/html-to-pdf" },
      { name: "Excel to JSON", href: "/excel-to-json" },
      { name: "Image to WebP", href: "/image-to-webp" },
      { name: "Image to SVG", href: "/image-to-svg" },
    ],
  },
  */
  {
    title: "COMPANY & LEGAL",
    accent: "text-gray-900",
    items: [
      { name: "About Us", href: "/about" },
      { name: "WhatsApp to PDF", href: "/chats" },
      { name: "FAQ", href: "/faq" },
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
      { name: "Contact Support", href: "/contact" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="w-full bg-white border-t border-gray-200 mt-auto">
      {/* Top Value / Trust Banner */}
      <TrustBanner />

      {/* Main Footer Links */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-6">
          {/* Brand Info Column */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1 space-y-4">
            <Link href="/" className="inline-block" aria-label="ApniPDF Home">
              <Image
                src="/logo/logo.png"
                alt="ApniPDF"
                width={160}
                height={46}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-xs text-gray-500 leading-relaxed pr-2">
              Every tool you need to convert, compress, and edit PDFs, Word documents, Excel sheets, and images in one place.
            </p>

            {/* Social Media Links */}
            <div className="pt-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400 mb-2.5">
                Follow Us
              </p>
              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`ApniPDF on ${social.name}`}
                      title={social.name}
                      className={`w-9 h-9 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center transition-all duration-200 shadow-2xs hover:scale-105 ${social.hoverBg}`}
                    >
                      <Icon className="w-4 h-4 fill-current" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Categorized Link Columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="space-y-3">
              <h4 className={`text-xs font-extrabold uppercase tracking-wider ${col.accent}`}>
                {col.title}
              </h4>
              <ul className="space-y-2">
                {col.items.map((item) => (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className="text-xs text-gray-600 hover:text-[#6e3c2e] hover:underline transition-colors block"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-100 bg-gray-50/70 py-6">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
            <div>
              &copy; {new Date().getFullYear()} <span className="font-bold text-[#6e3c2e]">ApniPDFS</span>. All rights reserved.
            </div>

            {/* Quick Social Links in Bottom Bar */}
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Follow ApniPDF on ${social.name}`}
                    title={social.name}
                    className={`text-gray-400 ${social.hoverColor} transition-colors p-1`}
                  >
                    <Icon className="w-4 h-4 fill-current" />
                  </a>
                );
              })}
            </div>

            <div className="flex items-center gap-4 font-medium">
              <Link href="/privacy" className="hover:text-[#6e3c2e] transition-colors">
                Privacy
              </Link>
              <span>•</span>
              <Link href="/terms" className="hover:text-[#6e3c2e] transition-colors">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

