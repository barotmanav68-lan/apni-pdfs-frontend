"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

interface ToolItem {
  name: string;
  href: string;
  description?: string;
  badge?: string;
}

interface ToolGroup {
  groupTitle: string;
  items: ToolItem[];
}

const PDF_MENU: ToolGroup[] = [
  {
    groupTitle: "PDF TOOLS",
    items: [
      { name: "Edit PDF", href: "/edit-pdf", description: "Add annotations, text, and signatures", badge: "New" },
      { name: "Merge PDF", href: "/merge-pdf", description: "Combine multiple PDFs into one file", badge: "Popular" },
      { name: "Split PDF", href: "/split-pdf", description: "Extract pages or separate documents" },
    ],
  },
  /*
  {
    groupTitle: "ORGANIZE & EDIT",
    items: [
      { name: "Compress PDF", href: "/compress-pdf", description: "Reduce file size while keeping quality" },
      { name: "Organize PDF", href: "/organize-pdf", description: "Sort, add, or delete PDF pages" },
    ],
  },
  {
    groupTitle: "CONVERT TO / FROM PDF",
    items: [
      { name: "PDF to Word", href: "/pdf-to-word", description: "Convert PDF to editable DOCX" },
      { name: "PDF to Excel", href: "/pdf-to-excel", description: "Pull data into Excel spreadsheets" },
      { name: "PDF to JPG", href: "/pdf-to-jpg", description: "Extract images or turn pages into JPG" },
      { name: "Word to PDF", href: "/word-to-pdf", description: "Save DOCX files as PDF documents" },
      { name: "Excel to PDF", href: "/excel-to-pdf", description: "Make XLSX spreadsheets easy to read" },
      { name: "JPG to PDF", href: "/jpg-to-pdf", description: "Convert pictures into PDF" },
    ],
  },
  {
    groupTitle: "SECURITY & OPTIMIZE",
    items: [
      { name: "Protect PDF", href: "/protect-pdf", description: "Lock your PDF with a password" },
      { name: "Unlock PDF", href: "/unlock-pdf", description: "Remove PDF password security" },
      { name: "Sign PDF", href: "/sign-pdf", description: "Sign documents and request signatures" },
      { name: "Repair PDF", href: "/repair-pdf", description: "Fix damaged or corrupt PDF files" },
      { name: "OCR PDF", href: "/ocr-pdf", description: "Make scanned text searchable" },
    ],
  },
  */
];

const WORD_MENU: ToolGroup[] = [
  {
    groupTitle: "WORD TOOLS",
    items: [
      { name: "Edit Word", href: "/edit-word", description: "Edit DOCX online without MS Office", badge: "New" },
      { name: "Merge Word", href: "/merge-word", description: "Combine multiple DOCX files" },
      { name: "Split Word", href: "/split-word", description: "Separate Word document sections" },
    ],
  },
  /*
  {
    groupTitle: "CONVERT FROM WORD",
    items: [
      { name: "Word to PDF", href: "/word-to-pdf", description: "Convert DOC and DOCX files to PDF" },
      { name: "Word to JPG", href: "/word-to-jpg", description: "Convert Word pages to JPG images" },
      { name: "Word to TXT", href: "/word-to-txt", description: "Extract plain text from Word files" },
      { name: "Word to HTML", href: "/word-to-html", description: "Convert Word documents to web pages" },
    ],
  },
  {
    groupTitle: "CONVERT TO WORD",
    items: [
      { name: "PDF to Word", href: "/pdf-to-word", description: "Convert PDF documents to editable DOCX" },
      { name: "JPG to Word", href: "/jpg-to-word", description: "OCR images into editable Word files" },
      { name: "TXT to Word", href: "/txt-to-word", description: "Convert plain text to Word document" },
    ],
  },
  */
];

const EXCEL_MENU: ToolGroup[] = [
  {
    groupTitle: "EXCEL TOOLS",
    items: [
      { name: "Edit Spreadsheet", href: "/excel", description: "View & edit spreadsheet tables", badge: "New" },
      { name: "Merge Sheets", href: "/merge-excel", description: "Combine multiple workbooks" },
      { name: "Split Sheets", href: "/split-excel", description: "Separate Excel sheets into individual files" },
    ],
  },
  /*
  {
    groupTitle: "CONVERT FROM EXCEL",
    items: [
      { name: "Excel to PDF", href: "/excel-to-pdf", description: "Convert XLS and XLSX sheets to PDF" },
      { name: "Excel to CSV", href: "/excel-to-csv", description: "Convert Excel sheets to CSV format" },
      { name: "Excel to JSON", href: "/excel-to-json", description: "Extract spreadsheet data to JSON" },
      { name: "Excel to HTML", href: "/excel-to-html", description: "Convert tables to HTML code" },
    ],
  },
  {
    groupTitle: "CONVERT TO EXCEL",
    items: [
      { name: "PDF to Excel", href: "/pdf-to-excel", description: "Extract tabular data from PDF to XLSX" },
      { name: "CSV to Excel", href: "/csv-to-excel", description: "Convert CSV files to formatted Excel" },
      { name: "JPG to Excel", href: "/jpg-to-excel", description: "OCR image tables into Excel sheets" },
    ],
  },
  */
];

const IMAGE_MENU: ToolGroup[] = [
  {
    groupTitle: "IMAGE TOOLS",
    items: [
      { name: "Edit Image", href: "/image", description: "Filters, crop & rotate images", badge: "New" },
      { name: "Merge Images", href: "/merge-images", description: "Combine multiple pictures" },
      { name: "Split Image", href: "/split-image", description: "Divide pictures into halves or slices" },
    ],
  },
  {
    groupTitle: "CONVERT IMAGES",
    items: [
      { name: "JPG to PNG", href: "/jpg-to-png", description: "Convert JPG to lossless PNG", badge: "Essential" },
      { name: "PNG to JPG", href: "/png-to-jpg", description: "Shrink PNG to compact JPG" },
      { name: "Image to WebP", href: "/image-to-webp", description: "Convert to modern WebP format", badge: "Fast Web" },
      { name: "WebP to JPG", href: "/webp-to-jpg", description: "Convert WebP to universal JPG" },
    ],
  },
];

const CONVERT_MENU: ToolGroup[] = [
  {
    groupTitle: "CONVERT TOOLS",
    items: [
      { name: "Doc to PDF", href: "/word-to-pdf", description: "Convert Word DOCX to PDF instantly",        badge: "Popular" },
      { name: "PDF to Doc", href: "/pdf-to-word", description: "Convert PDF back to editable Word DOCX" },
    ],
  },
];

const CHAT_MENU: ToolGroup[] = [
  {
    groupTitle: "CHAT TOOLS",
    items: [
      {
        name: "WhatsApp to PDF",
        href: "/chats",
        description: "Convert WhatsApp chat .zip or .txt into clean PDF / HTML",
        badge: "New",
      },
    ],
  },
];

/*
const CONVERT_MENU: ToolGroup[] = [
  {
    groupTitle: "DOCUMENT CONVERTERS",
    items: [
      { name: "Word to PDF", href: "/word-to-pdf" },
      { name: "PDF to Word", href: "/pdf-to-word" },
      { name: "PowerPoint to PDF", href: "/powerpoint-to-pdf" },
      { name: "PDF to PowerPoint", href: "/pdf-to-powerpoint" },
      { name: "HTML to PDF", href: "/html-to-pdf" },
      { name: "PDF to TXT", href: "/pdf-to-txt" },
    ],
  },
  {
    groupTitle: "SPREADSHEET CONVERTERS",
    items: [
      { name: "Excel to PDF", href: "/excel-to-pdf" },
      { name: "PDF to Excel", href: "/pdf-to-excel" },
      { name: "CSV to Excel", href: "/csv-to-excel" },
      { name: "Excel to CSV", href: "/excel-to-csv" },
      { name: "Excel to JSON", href: "/excel-to-json" },
    ],
  },
  {
    groupTitle: "IMAGE CONVERTERS",
    items: [
      { name: "JPG to PDF", href: "/jpg-to-pdf" },
      { name: "PDF to JPG", href: "/pdf-to-jpg" },
      { name: "PNG to JPG", href: "/png-to-jpg" },
      { name: "JPG to PNG", href: "/jpg-to-png" },
      { name: "Image to WebP", href: "/image-to-webp" },
      { name: "SVG Converter", href: "/image-to-svg" },
    ],
  },
];
*/

const ALL_TOOLS_CATEGORIES = [
  {
    title: "PDF TOOLS",
    color: "text-[#6e3c2e] border-[#6e3c2e]/40",
    dot: "bg-[#6e3c2e]",
    items: [
      { name: "Edit PDF", href: "/edit-pdf" },
      { name: "Merge PDF", href: "/merge-pdf" },
      { name: "Split PDF", href: "/split-pdf" },
      /*
      { name: "Compress PDF", href: "/compress-pdf" },
      { name: "Protect PDF", href: "/protect-pdf" },
      { name: "Unlock PDF", href: "/unlock-pdf" },
      */
    ],
  },
  {
    title: "WORD TOOLS",
    color: "text-blue-600 border-blue-500",
    dot: "bg-blue-600",
    items: [
      { name: "Edit Word", href: "/edit-word" },
      { name: "Merge Word", href: "/merge-word" },
      { name: "Split Word", href: "/split-word" },
      /*
      { name: "Word to PDF", href: "/word-to-pdf" },
      { name: "PDF to Word", href: "/pdf-to-word" },
      { name: "Compress Word", href: "/compress-word" },
      { name: "Word to JPG", href: "/word-to-jpg" },
      { name: "Protect Word", href: "/protect-word" },
      */
    ],
  },
  {
    title: "EXCEL TOOLS",
    color: "text-emerald-600 border-emerald-500",
    dot: "bg-emerald-600",
    items: [
      { name: "Edit Spreadsheet", href: "/excel" },
      { name: "Merge Sheets", href: "/merge-excel" },
      { name: "Split Sheets", href: "/split-excel" },
      /*
      { name: "Excel to PDF", href: "/excel-to-pdf" },
      { name: "PDF to Excel", href: "/pdf-to-excel" },
      { name: "Compress Excel", href: "/compress-excel" },
      { name: "Excel to CSV", href: "/excel-to-csv" },
      { name: "CSV to Excel", href: "/csv-to-excel" },
      */
    ],
  },
  {
    title: "IMAGE TOOLS",
    color: "text-amber-600 border-amber-500",
    dot: "bg-amber-500",
    items: [
      { name: "Edit Image", href: "/image" },
      { name: "Merge Images", href: "/merge-images" },
      { name: "Split Image", href: "/split-image" },
      { name: "JPG to PNG", href: "/jpg-to-png" },
      { name: "PNG to JPG", href: "/png-to-jpg" },
      { name: "Image to WebP", href: "/image-to-webp" },
      { name: "WebP to JPG", href: "/webp-to-jpg" },
    ],
  },
  {
    title: "CHAT TOOLS",
    color: "text-emerald-700 border-emerald-500",
    dot: "bg-emerald-500",
    items: [
      { name: "WhatsApp to PDF", href: "/chats" },
    ],
  },
  {
    title: "CONVERT",
    color: "text-indigo-600 border-indigo-500",
    dot: "bg-indigo-600",
    items: [
      { name: "Doc to PDF", href: "/word-to-pdf" },
      { name: "PDF to Doc", href: "/pdf-to-word" },
    ],
  },
  /*
  {
    title: "CONVERT TOOLS",
    color: "text-indigo-600 border-indigo-500",
    dot: "bg-indigo-600",
    items: [
      { name: "PowerPoint to PDF", href: "/powerpoint-to-pdf" },
      { name: "PDF to PowerPoint", href: "/pdf-to-powerpoint" },
      { name: "HTML to PDF", href: "/html-to-pdf" },
      { name: "Excel to JSON", href: "/excel-to-json" },
      { name: "Image to SVG", href: "/image-to-svg" },
      { name: "WebP Converter", href: "/image-to-webp" },
    ],
  },
  */
];

type MenuKey = "pdf" | "word" | "excel" | "image" | "chats" | "convert" | "all" | null;

export default function Navbar() {
  const [activeDropdown, setActiveDropdown] = useState<MenuKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMobileAccordion, setOpenMobileAccordion] = useState<string | null>(null);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = (menu: MenuKey) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveDropdown(menu);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  const toggleMobileAccordion = (key: string) => {
    setOpenMobileAccordion(openMobileAccordion === key ? null : key);
  };

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <header ref={navRef} className="sticky top-0 z-50 w-full bg-white border-b border-gray-200 shadow-xs">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between relative">
          {/* Left section: Logo */}
          <div className="flex items-center shrink-0">
            <Link href="/" className="flex items-center shrink-0" aria-label="ApniPDF Home">
              <Image
                src="/logo/logo.png"
                alt="ApniPDF"
                width={160}
                height={46}
                className="h-10 sm:h-11 w-auto object-contain"
                priority
              />
            </Link>
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center justify-center gap-1 xl:gap-2 flex-1 mx-4">
              {/* PDF TOOLS */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter("pdf")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "pdf" ? null : "pdf")}
                  className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 text-[13px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeDropdown === "pdf" ? "text-[#6e3c2e]" : "text-gray-800 hover:text-[#6e3c2e]"
                  }`}
                  aria-expanded={activeDropdown === "pdf"}
                >
                  <span>PDF TOOLS</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "pdf" ? "rotate-180 text-[#6e3c2e]" : "text-gray-500"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {activeDropdown === "pdf" && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[300px] transition-all">
                    <div className="bg-white rounded-lg shadow-2xl border border-gray-100 overflow-hidden">
                      <div className="p-5 grid grid-cols-1 gap-4">
                        {PDF_MENU.map((group) => (
                          <div key={group.groupTitle}>
                            <h3 className="text-xs font-bold text-[#6e3c2e] uppercase tracking-wider mb-3 pb-1 border-b border-[#eddcd8]">
                              {group.groupTitle}
                            </h3>
                            <ul className="space-y-1">
                              {group.items.map((item) => (
                                <li key={item.name}>
                                  <Link
                                    href={item.href}
                                    onClick={() => setActiveDropdown(null)}
                                    className="group flex flex-col p-1.5 rounded-md hover:bg-[#fbf5f3] transition-colors"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-gray-800 group-hover:text-[#6e3c2e] transition-colors">
                                        {item.name}
                                      </span>
                                      {item.badge && (
                                        <span className="text-[10px] font-extrabold bg-[#f2f9f0] text-[#2e8016] px-1.5 py-0.2 rounded">
                                          {item.badge}
                                        </span>
                                      )}
                                    </div>
                                    {item.description && (
                                      <span className="text-[11px] text-gray-500 line-clamp-1">
                                        {item.description}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="bg-[#fbf5f3] px-5 py-2.5 border-t border-[#eddcd8] flex items-center justify-between rounded-b-lg">
                        <Link
                          href="/pdf-tools"
                          onClick={() => setActiveDropdown(null)}
                          className="text-xs font-bold text-[#6e3c2e] hover:underline flex items-center gap-1 w-full justify-between"
                        >
                          <span>View All PDF Tools</span>
                          <span>&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* WORD TOOLS */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter("word")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "word" ? null : "word")}
                  className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 text-[13px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeDropdown === "word" ? "text-blue-600" : "text-gray-800 hover:text-blue-600"
                  }`}
                  aria-expanded={activeDropdown === "word"}
                >
                  <span>WORD</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "word" ? "rotate-180 text-blue-600" : "text-gray-500"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {activeDropdown === "word" && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[300px] transition-all">
                    <div className="bg-white rounded-lg shadow-2xl border border-gray-100 overflow-hidden">
                      <div className="p-5 grid grid-cols-1 gap-4">
                        {WORD_MENU.map((group) => (
                          <div key={group.groupTitle}>
                            <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-3 pb-1 border-b border-blue-100">
                              {group.groupTitle}
                            </h3>
                            <ul className="space-y-1">
                              {group.items.map((item) => (
                                <li key={item.name}>
                                  <Link
                                    href={item.href}
                                    onClick={() => setActiveDropdown(null)}
                                    className="group flex flex-col p-1.5 rounded-md hover:bg-blue-50/50 transition-colors"
                                  >
                                    <span className="text-xs font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
                                      {item.name}
                                    </span>
                                    {item.description && (
                                      <span className="text-[11px] text-gray-500 line-clamp-1">
                                        {item.description}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="bg-[#f0f7ff] px-5 py-2.5 border-t border-blue-100 flex items-center justify-between rounded-b-lg">
                        <Link
                          href="/word-tools"
                          onClick={() => setActiveDropdown(null)}
                          className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 w-full justify-between"
                        >
                          <span>View All Word Tools</span>
                          <span>&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* EXCEL TOOLS */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter("excel")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "excel" ? null : "excel")}
                  className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 text-[13px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeDropdown === "excel" ? "text-emerald-600" : "text-gray-800 hover:text-emerald-600"
                  }`}
                  aria-expanded={activeDropdown === "excel"}
                >
                  <span>EXCEL</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "excel" ? "rotate-180 text-emerald-600" : "text-gray-500"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {activeDropdown === "excel" && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[300px] transition-all">
                    <div className="bg-white rounded-lg shadow-2xl border border-gray-100 overflow-hidden">
                      <div className="p-5 grid grid-cols-1 gap-4">
                        {EXCEL_MENU.map((group) => (
                          <div key={group.groupTitle}>
                            <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3 pb-1 border-b border-emerald-100">
                              {group.groupTitle}
                            </h3>
                            <ul className="space-y-1">
                              {group.items.map((item) => (
                                <li key={item.name}>
                                  <Link
                                    href={item.href}
                                    onClick={() => setActiveDropdown(null)}
                                    className="group flex flex-col p-1.5 rounded-md hover:bg-emerald-50/50 transition-colors"
                                  >
                                    <span className="text-xs font-bold text-gray-800 group-hover:text-emerald-600 transition-colors">
                                      {item.name}
                                    </span>
                                    {item.description && (
                                      <span className="text-[11px] text-gray-500 line-clamp-1">
                                        {item.description}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="bg-[#f0fdf4] px-5 py-2.5 border-t border-emerald-100 flex items-center justify-between rounded-b-lg">
                        <Link
                          href="/excel-tools"
                          onClick={() => setActiveDropdown(null)}
                          className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1 w-full justify-between"
                        >
                          <span>View All Excel Tools</span>
                          <span>&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* IMAGE TOOLS */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter("image")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "image" ? null : "image")}
                  className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 text-[13px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeDropdown === "image" ? "text-amber-600" : "text-gray-800 hover:text-amber-600"
                  }`}
                  aria-expanded={activeDropdown === "image"}
                >
                  <span>IMAGE</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "image" ? "rotate-180 text-amber-600" : "text-gray-500"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {activeDropdown === "image" && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[520px] transition-all">
                    <div className="bg-white rounded-lg shadow-2xl border border-gray-100 overflow-hidden">
                      <div className="p-5 grid grid-cols-2 gap-6">
                        {IMAGE_MENU.map((group) => (
                          <div key={group.groupTitle}>
                            <h3 className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-3 pb-1 border-b border-amber-100">
                              {group.groupTitle}
                            </h3>
                            <ul className="space-y-1">
                              {group.items.map((item) => (
                                <li key={item.name}>
                                  <Link
                                    href={item.href}
                                    onClick={() => setActiveDropdown(null)}
                                    className="group flex flex-col p-1.5 rounded-md hover:bg-amber-50/50 transition-colors"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-gray-800 group-hover:text-amber-600 transition-colors">
                                        {item.name}
                                      </span>
                                      {item.badge && (
                                        <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded">
                                          {item.badge}
                                        </span>
                                      )}
                                    </div>
                                    {item.description && (
                                      <span className="text-[11px] text-gray-500 line-clamp-1">
                                        {item.description}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="bg-[#fffbeb] px-5 py-2.5 border-t border-amber-100 flex items-center justify-between rounded-b-lg">
                        <Link
                          href="/image-tools"
                          onClick={() => setActiveDropdown(null)}
                          className="text-xs font-bold text-amber-600 hover:underline flex items-center gap-1 w-full justify-between"
                        >
                          <span>View All Image Tools</span>
                          <span>&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/*
              // CONVERT (Commented out)
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter("convert")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "convert" ? null : "convert")}
                  className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 text-[13px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeDropdown === "convert" ? "text-indigo-600" : "text-gray-800 hover:text-indigo-600"
                  }`}
                  aria-expanded={activeDropdown === "convert"}
                >
                  <span>CONVERT</span>
                </button>
              </div>
              */}

              {/* CONVERT */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter("convert")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "convert" ? null : "convert")}
                  className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 text-[13px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeDropdown === "convert" ? "text-indigo-600" : "text-gray-800 hover:text-indigo-600"
                  }`}
                  aria-expanded={activeDropdown === "convert"}
                >
                  <span>CONVERT</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "convert" ? "rotate-180 text-indigo-600" : "text-gray-500"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {activeDropdown === "convert" && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[300px] transition-all">
                    <div className="bg-white rounded-lg shadow-2xl border border-gray-100 overflow-hidden">
                      <div className="p-5">
                        {CONVERT_MENU.map((group) => (
                          <div key={group.groupTitle}>
                            <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-3 pb-1 border-b border-indigo-100">
                              {group.groupTitle}
                            </h3>
                            <ul className="space-y-1">
                              {group.items.map((item) => (
                                <li key={item.name}>
                                  <Link
                                    href={item.href}
                                    onClick={() => setActiveDropdown(null)}
                                    className="group flex flex-col p-1.5 rounded-md hover:bg-indigo-50/50 transition-colors"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">
                                        {item.name}
                                      </span>
                                      {item.badge && (
                                        <span className="text-[10px] font-extrabold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">
                                          {item.badge}
                                        </span>
                                      )}
                                    </div>
                                    {item.description && (
                                      <span className="text-[11px] text-gray-500 line-clamp-1">
                                        {item.description}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CHATS */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter("chats")}
                onMouseLeave={handleMouseLeave}
              >
                <Link
                  href="/chats"
                  onClick={() => setActiveDropdown(null)}
                  className={`flex items-center gap-1.5 px-2.5 xl:px-3 py-2 text-[13px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeDropdown === "chats" ? "text-emerald-600" : "text-gray-800 hover:text-emerald-600"
                  }`}
                  aria-expanded={activeDropdown === "chats"}
                >
                  <span>CHATS</span>
                  <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded-full shadow-2xs">
                    New
                  </span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "chats" ? "rotate-180 text-emerald-600" : "text-gray-500"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </Link>

                {activeDropdown === "chats" && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[320px] transition-all">
                    <div className="bg-white rounded-lg shadow-2xl border border-gray-100 overflow-hidden">
                      <div className="p-5 grid grid-cols-1 gap-4">
                        {CHAT_MENU.map((group) => (
                          <div key={group.groupTitle}>
                            <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3 pb-1 border-b border-emerald-100">
                              {group.groupTitle}
                            </h3>
                            <ul className="space-y-1">
                              {group.items.map((item) => (
                                <li key={item.name}>
                                  <Link
                                    href={item.href}
                                    onClick={() => setActiveDropdown(null)}
                                    className="group flex flex-col p-2 rounded-md hover:bg-emerald-50/50 transition-colors"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-bold text-gray-800 group-hover:text-emerald-700 transition-colors">
                                        {item.name}
                                      </span>
                                      {item.badge && (
                                        <span className="text-[10px] font-extrabold bg-[#f2f9f0] text-[#2e8016] px-1.5 py-0.2 rounded">
                                          {item.badge}
                                        </span>
                                      )}
                                    </div>
                                    {item.description && (
                                      <span className="text-[11px] text-gray-500 line-clamp-1">
                                        {item.description}
                                      </span>
                                    )}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="bg-[#f0fdf4] px-5 py-2.5 border-t border-emerald-100 flex items-center justify-between rounded-b-lg">
                        <Link
                          href="/chats"
                          onClick={() => setActiveDropdown(null)}
                          className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1 w-full justify-between"
                        >
                          <span>Open Chat Studio</span>
                          <span>&rarr;</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ALL TOOLS MEGA MENU */}
              <div
                className="relative"
                onMouseEnter={() => handleMouseEnter("all")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown(activeDropdown === "all" ? null : "all")}
                  className={`flex items-center gap-1 px-2.5 xl:px-3 py-2 text-[13px] font-bold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer ${
                    activeDropdown === "all" ? "text-[#2e8016]" : "text-gray-800 hover:text-[#2e8016]"
                  }`}
                  aria-expanded={activeDropdown === "all"}
                >
                  <span>ALL TOOLS</span>
                  <svg
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "all" ? "rotate-180 text-[#2e8016]" : "text-gray-500"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {activeDropdown === "all" && (
                  <div className="absolute right-0 top-full pt-2 w-[680px] max-w-[calc(100vw-2rem)] transition-all">
                    <div className="bg-white rounded-lg shadow-2xl border border-gray-100 overflow-hidden">
                      <div className="p-5 grid grid-cols-4 gap-4">
                        {ALL_TOOLS_CATEGORIES.map((cat) => (
                          <div key={cat.title}>
                            <div className="flex items-center gap-1.5 mb-2.5 pb-1 border-b border-gray-100">
                              <span className={`w-2 h-2 rounded-full ${cat.dot}`} />
                              <h4 className={`text-[11px] font-black uppercase tracking-wider ${cat.color}`}>
                                {cat.title}
                              </h4>
                            </div>
                            <ul className="space-y-1.5">
                              {cat.items.map((tool) => (
                                <li key={tool.name}>
                                  <Link
                                    href={tool.href}
                                    onClick={() => setActiveDropdown(null)}
                                    className="text-xs font-medium text-gray-700 hover:text-[#2e8016] block py-0.5 hover:underline transition-colors"
                                  >
                                    {tool.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      <div className="bg-[#f6f9f6] px-5 py-2.5 border-t border-[#e2ede2] flex flex-wrap items-center justify-between gap-2 rounded-b-lg">
                        <span className="text-xs text-gray-500 font-medium">Explore all format suites</span>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                          <Link
                            href="/pdf-tools"
                            onClick={() => setActiveDropdown(null)}
                            className="text-[#6e3c2e] hover:underline"
                          >
                            PDF Tools →
                          </Link>
                          <Link
                            href="/word-tools"
                            onClick={() => setActiveDropdown(null)}
                            className="text-blue-600 hover:underline"
                          >
                            Word Tools →
                          </Link>
                          <Link
                            href="/excel-tools"
                            onClick={() => setActiveDropdown(null)}
                            className="text-emerald-600 hover:underline"
                          >
                            Excel Tools →
                          </Link>
                          <Link
                            href="/image-tools"
                            onClick={() => setActiveDropdown(null)}
                            className="text-amber-600 hover:underline"
                          >
                            Image Tools →
                          </Link>
                          {/*
                          <Link
                            href="/convert-tools"
                            onClick={() => setActiveDropdown(null)}
                            className="text-indigo-600 hover:underline"
                          >
                            Convert Tools →
                          </Link>
                          */}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
          </nav>

          {/* Right section: Mobile Hamburger Button & Desktop Balanced Spacer */}
          <div className="flex items-center justify-end">
            {/* Desktop spacer to balance the logo width and keep nav dead-center */}
            <div className="hidden lg:block w-36 xl:w-40 shrink-0 pointer-events-none" aria-hidden="true" />

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 text-gray-700 hover:text-[#2e8016] hover:bg-[#2e8016]/10 rounded-md transition-colors"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white px-4 pt-3 pb-8 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="flex flex-col space-y-1">
            {/* Mobile PDF Section */}
            <div className="border-b border-gray-100 py-1.5">
              <button
                type="button"
                onClick={() => toggleMobileAccordion("pdf")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold uppercase tracking-wide text-gray-800 hover:text-[#6e3c2e] rounded-md"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#6e3c2e]" />
                  <span>PDF TOOLS</span>
                </div>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "pdf" ? "rotate-180 text-[#6e3c2e]" : "text-gray-500"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {openMobileAccordion === "pdf" && (
                <div className="pl-5 pr-2 py-2 space-y-3 bg-[#fbf5f3] rounded-md mt-1">
                  {PDF_MENU.map((group) => (
                    <div key={group.groupTitle}>
                      <div className="text-[11px] font-bold text-[#6e3c2e] uppercase mb-1">
                        {group.groupTitle}
                      </div>
                      <div className="space-y-1 pl-1">
                        {group.items.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-xs font-semibold text-gray-700 hover:text-[#6e3c2e] py-0.5"
                          >
                            {tool.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-[#eddcd8]">
                    <Link
                      href="/pdf-tools"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-xs font-bold text-[#6e3c2e] hover:underline"
                    >
                      View All PDF Tools →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Word Section */}
            <div className="border-b border-gray-100 py-1.5">
              <button
                type="button"
                onClick={() => toggleMobileAccordion("word")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold uppercase tracking-wide text-gray-800 hover:text-blue-600 rounded-md"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  <span>WORD TOOLS</span>
                </div>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "word" ? "rotate-180 text-blue-600" : "text-gray-500"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {openMobileAccordion === "word" && (
                <div className="pl-5 pr-2 py-2 space-y-3 bg-blue-50/30 rounded-md mt-1">
                  {WORD_MENU.map((group) => (
                    <div key={group.groupTitle}>
                      <div className="text-[11px] font-bold text-blue-600 uppercase mb-1">
                        {group.groupTitle}
                      </div>
                      <div className="space-y-1 pl-1">
                        {group.items.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-xs font-semibold text-gray-700 hover:text-blue-600 py-0.5"
                          >
                            {tool.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-blue-100">
                    <Link
                      href="/word-tools"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-xs font-bold text-blue-600 hover:underline"
                    >
                      View Word Tools →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Excel Section */}
            <div className="border-b border-gray-100 py-1.5">
              <button
                type="button"
                onClick={() => toggleMobileAccordion("excel")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold uppercase tracking-wide text-gray-800 hover:text-emerald-600 rounded-md"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <span>EXCEL TOOLS</span>
                </div>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "excel" ? "rotate-180 text-emerald-600" : "text-gray-500"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {openMobileAccordion === "excel" && (
                <div className="pl-5 pr-2 py-2 space-y-3 bg-emerald-50/30 rounded-md mt-1">
                  {EXCEL_MENU.map((group) => (
                    <div key={group.groupTitle}>
                      <div className="text-[11px] font-bold text-emerald-600 uppercase mb-1">
                        {group.groupTitle}
                      </div>
                      <div className="space-y-1 pl-1">
                        {group.items.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-xs font-semibold text-gray-700 hover:text-emerald-600 py-0.5"
                          >
                            {tool.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-emerald-100">
                    <Link
                      href="/excel-tools"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-xs font-bold text-emerald-600 hover:underline"
                    >
                      View Excel Tools →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Image Section */}
            <div className="border-b border-gray-100 py-1.5">
              <button
                type="button"
                onClick={() => toggleMobileAccordion("image")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold uppercase tracking-wide text-gray-800 hover:text-amber-600 rounded-md"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>IMAGE TOOLS</span>
                </div>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "image" ? "rotate-180 text-amber-600" : "text-gray-500"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {openMobileAccordion === "image" && (
                <div className="pl-5 pr-2 py-2 space-y-3 bg-amber-50/30 rounded-md mt-1">
                  {IMAGE_MENU.map((group) => (
                    <div key={group.groupTitle}>
                      <div className="text-[11px] font-bold text-amber-600 uppercase mb-1">
                        {group.groupTitle}
                      </div>
                      <div className="space-y-1 pl-1">
                        {group.items.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-xs font-semibold text-gray-700 hover:text-amber-600 py-0.5"
                          >
                            {tool.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-amber-100">
                    <Link
                      href="/image-tools"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-xs font-bold text-amber-600 hover:underline"
                    >
                      View Image Tools →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Convert Section */}
            <div className="border-b border-gray-100 py-1.5">
              <button
                type="button"
                onClick={() => toggleMobileAccordion("convert")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold uppercase tracking-wide text-gray-800 hover:text-indigo-600 rounded-md"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-600" />
                  <span>CONVERT</span>
                </div>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "convert" ? "rotate-180 text-indigo-600" : "text-gray-500"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {openMobileAccordion === "convert" && (
                <div className="pl-5 pr-2 py-2 space-y-3 bg-indigo-50/30 rounded-md mt-1">
                  {CONVERT_MENU.map((group) => (
                    <div key={group.groupTitle}>
                      <div className="text-[11px] font-bold text-indigo-600 uppercase mb-1">
                        {group.groupTitle}
                      </div>
                      <div className="space-y-1 pl-1">
                        {group.items.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-xs font-semibold text-gray-700 hover:text-indigo-600 py-0.5"
                          >
                            {tool.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Chats Section */}
            <div className="border-b border-gray-100 py-1.5">
              <button
                type="button"
                onClick={() => toggleMobileAccordion("chats")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold uppercase tracking-wide text-gray-800 hover:text-emerald-700 rounded-md"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>CHATS</span>
                  <span className="text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded-full shadow-2xs">
                    New
                  </span>
                </div>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "chats" ? "rotate-180 text-emerald-600" : "text-gray-500"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {openMobileAccordion === "chats" && (
                <div className="pl-5 pr-2 py-2 space-y-3 bg-emerald-50/30 rounded-md mt-1">
                  {CHAT_MENU.map((group) => (
                    <div key={group.groupTitle}>
                      <div className="text-[11px] font-bold text-emerald-700 uppercase mb-1">
                        {group.groupTitle}
                      </div>
                      <div className="space-y-1 pl-1">
                        {group.items.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-xs font-semibold text-gray-700 hover:text-emerald-700 py-0.5"
                          >
                            {tool.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-emerald-100">
                    <Link
                      href="/chats"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-xs font-bold text-emerald-700 hover:underline"
                    >
                      Open Chat Studio →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/*
            // Mobile Convert Section (Commented out)
            <div className="border-b border-gray-100 py-1.5">
              <button
                type="button"
                onClick={() => toggleMobileAccordion("convert")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold uppercase tracking-wide text-gray-800 hover:text-indigo-600 rounded-md"
              >
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-600" />
                  <span>CONVERT</span>
                </div>
              </button>
            </div>
            */}

            {/* Mobile All Tools Section */}
            <div className="py-1.5">
              <button
                type="button"
                onClick={() => toggleMobileAccordion("all")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold uppercase tracking-wide text-gray-800 hover:text-gray-900 rounded-md"
              >
                <span>ALL TOOLS</span>
                <svg
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openMobileAccordion === "all" ? "rotate-180 text-gray-800" : "text-gray-500"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {openMobileAccordion === "all" && (
                <div className="pl-5 pr-2 py-2 space-y-3 bg-gray-50 rounded-md mt-1">
                  {ALL_TOOLS_CATEGORIES.map((cat) => (
                    <div key={cat.title}>
                      <div className={`text-[11px] font-bold uppercase mb-1 ${cat.color}`}>
                        {cat.title}
                      </div>
                      <div className="space-y-1 pl-1">
                        {cat.items.map((tool) => (
                          <Link
                            key={tool.name}
                            href={tool.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-xs font-medium text-gray-700 hover:text-gray-900 py-0.5"
                          >
                            {tool.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
