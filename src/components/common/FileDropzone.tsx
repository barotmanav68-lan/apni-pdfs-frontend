"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  FilePlus,
  ChevronDown,
  X,
  HardDrive,
  Link2,
  FileText,
  UploadCloud,
  CheckCircle2,
} from "lucide-react";

export type DropzoneColorScheme =
  | "yellow"
  | "brand"
  | "pdf"
  | "word"
  | "excel"
  | "image"
  | "charcoal"
  | "convert"
  | "indigo";

export interface FileDropzoneProps {
  /** Accepted file formats (e.g., ".pdf", "image/*", ".docx,.doc", ".xlsx") */
  accept?: string;
  /** Allow selecting multiple files (default: true) */
  multiple?: boolean;
  /** Primary button label */
  buttonText?: string;
  /** Subtitle / drop instructions */
  dropText?: string;
  /** Alias for dropText */
  subText?: string;
  /** Color theme for the dropzone container */
  colorScheme?: DropzoneColorScheme;
  /** Alias for colorScheme */
  format?: DropzoneColorScheme;
  /** Center document badge text (default: "PDF") */
  badgeText?: string;
  /** Optional max file size in Megabytes */
  maxSizeMB?: number;
  /** Callback fired when files are chosen or dropped */
  onFilesSelected?: (files: File[]) => void;
  /** Custom action label when files are selected (e.g., "Merge PDF", "Convert", etc.) */
  actionButtonText?: string;
  /** Callback fired when the action button is clicked */
  onActionClick?: (files: File[]) => void;
  /** Optional additional CSS classes */
  className?: string;
}

const COLOR_SCHEME_STYLES: Record<
  DropzoneColorScheme,
  {
    fileBg: string;
    btn: string;
    btnDropdown: string;
    activeText: string;
    dragBorder: string;
  }
> = {
  yellow: {
    fileBg: "bg-[#e5a00d]",
    btn: "bg-[#e5a00d] hover:bg-[#cf8f0a] text-white",
    btnDropdown: "bg-[#cf8f0a] hover:bg-[#b87d05] text-white",
    activeText: "text-[#e5a00d]",
    dragBorder: "border-[#e5a00d]",
  },
  brand: {
    fileBg: "bg-[#6e3c2e]",
    btn: "bg-[#6e3c2e] hover:bg-[#593024] text-white",
    btnDropdown: "bg-[#593024] hover:bg-[#48261c] text-white",
    activeText: "text-[#6e3c2e]",
    dragBorder: "border-[#6e3c2e]",
  },
  pdf: {
    fileBg: "bg-[#6e3c2e]",
    btn: "bg-[#6e3c2e] hover:bg-[#593024] text-white",
    btnDropdown: "bg-[#593024] hover:bg-[#48261c] text-white",
    activeText: "text-[#6e3c2e]",
    dragBorder: "border-[#6e3c2e]",
  },
  word: {
    fileBg: "bg-blue-600",
    btn: "bg-blue-600 hover:bg-blue-700 text-white",
    btnDropdown: "bg-blue-700 hover:bg-blue-800 text-white",
    activeText: "text-blue-600",
    dragBorder: "border-blue-500",
  },
  excel: {
    fileBg: "bg-[#2e8016]",
    btn: "bg-[#2e8016] hover:bg-[#256812] text-white",
    btnDropdown: "bg-[#256812] hover:bg-[#1c500e] text-white",
    activeText: "text-[#2e8016]",
    dragBorder: "border-[#2e8016]",
  },
  image: {
    fileBg: "bg-amber-500",
    btn: "bg-amber-500 hover:bg-amber-600 text-white",
    btnDropdown: "bg-amber-600 hover:bg-amber-700 text-white",
    activeText: "text-amber-600",
    dragBorder: "border-amber-500",
  },
  charcoal: {
    fileBg: "bg-[#2b2d33]",
    btn: "bg-[#2b2d33] hover:bg-black text-white",
    btnDropdown: "bg-black text-white",
    activeText: "text-[#2b2d33]",
    dragBorder: "border-gray-700",
  },
  convert: {
    fileBg: "bg-indigo-600",
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
    btnDropdown: "bg-indigo-700 hover:bg-indigo-800 text-white",
    activeText: "text-indigo-600",
    dragBorder: "border-indigo-500",
  },
  indigo: {
    fileBg: "bg-indigo-600",
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
    btnDropdown: "bg-indigo-700 hover:bg-indigo-800 text-white",
    activeText: "text-indigo-600",
    dragBorder: "border-indigo-500",
  },
};

export function FileDropzone({
  accept = "*",
  multiple = true,
  buttonText = "CHOOSE ANY FILE",
  dropText,
  subText,
  colorScheme,
  format,
  badgeText,
  maxSizeMB = 100,
  onFilesSelected,
  actionButtonText,
  onActionClick,
  className = "",
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const effectiveScheme: DropzoneColorScheme = colorScheme || format || "yellow";
  const colors = COLOR_SCHEME_STYLES[effectiveScheme] || COLOR_SCHEME_STYLES.yellow;
  const effectiveDropText = dropText || subText || "or drop files here";
  const effectiveBadge =
    badgeText ||
    (effectiveScheme === "word"
      ? "DOCX"
      : effectiveScheme === "excel"
      ? "XLSX"
      : effectiveScheme === "image"
      ? "IMG"
      : "PDF");

  // Handle outside click to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFiles = (incomingFiles: FileList | null) => {
    if (!incomingFiles || incomingFiles.length === 0) return;
    setErrorMessage(null);

    const validFiles: File[] = [];
    const maxBytes = maxSizeMB * 1024 * 1024;

    for (let i = 0; i < incomingFiles.length; i++) {
      const file = incomingFiles[i];
      if (file.size > maxBytes) {
        setErrorMessage(`"${file.name}" exceeds the ${maxSizeMB}MB file limit.`);
        continue;
      }
      validFiles.push(file);
      if (!multiple) break;
    }

    if (validFiles.length > 0) {
      const updated = multiple ? [...selectedFiles, ...validFiles] : validFiles;
      setSelectedFiles(updated);
      onFilesSelected?.(updated);
    }
  };

  const removeFile = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updated);
    onFilesSelected?.(updated);
  };

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onFilesSelected?.([]);
  };

  // Drag events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const openFileBrowser = () => {
    setDropdownOpen(false);
    fileInputRef.current?.click();
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative w-full rounded-2xl sm:rounded-3xl bg-white border border-gray-200/90 p-4 sm:p-6 transition-all duration-200 select-none shadow-xs ${
        isDragging ? "scale-[1.01] ring-4 ring-gray-100" : ""
      } ${className}`}
    >
      {/* Hidden Native File Input (sr-only works more reliably than display:none across mobile WebViews) */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Dashed Inset Border */}
      <div
        className={`w-full py-10 sm:py-14 px-4 rounded-xl sm:rounded-2xl border-2 border-dashed ${
          isDragging ? `${colors.dragBorder} bg-gray-100/70` : "border-gray-300/80 bg-gray-50/50 hover:border-gray-400"
        } flex flex-col items-center justify-center text-center transition-all`}
      >
        {/* Layered Document Graphic (Spreadsheet, PDF, and Chart) */}
        <div className="relative mb-6 flex items-center justify-center pointer-events-none drop-shadow-md">
          {/* Left doc: Spreadsheet table grid */}
          <div className={`w-14 h-18 sm:w-16 sm:h-20 rounded-lg border-2 border-white ${colors.fileBg} p-1.5 flex flex-col justify-between transform -rotate-12 -translate-x-4 shadow-md`}>
            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="h-2 rounded-2xs bg-white/40" />
              ))}
            </div>
            <div className="h-1 bg-white/60 rounded-full w-full" />
          </div>

          {/* Center doc: PDF document with label */}
          <div className={`relative z-10 w-16 h-20 sm:w-18 sm:h-24 rounded-lg border-2 border-white ${colors.fileBg} p-2 flex flex-col justify-between shadow-xl`}>
            <div className="flex justify-end">
              <div className="w-3.5 h-3.5 rounded-2xs border border-white/80 bg-white/30" />
            </div>
            <div className="space-y-1.5">
              <div className="h-1.5 bg-white/90 rounded-full w-4/5" />
              <div className="h-1.5 bg-white/90 rounded-full w-full" />
              <div className="h-1.5 bg-white/90 rounded-full w-3/5" />
            </div>
            <div className="px-1 py-0.5 rounded-2xs bg-white text-[9px] font-black text-gray-900 text-center uppercase tracking-wider shadow-2xs">
              {effectiveBadge}
            </div>
          </div>

          {/* Right doc: Pie chart / Presentation */}
          <div className={`w-14 h-18 sm:w-16 sm:h-20 rounded-lg border-2 border-white ${colors.fileBg} p-2 flex flex-col justify-between transform rotate-12 translate-x-4 shadow-md`}>
            <div className="w-7 h-7 rounded-full border-2 border-white mx-auto flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white rounded-full" />
            </div>
            <div className="space-y-1">
              <div className="h-1 bg-white/70 rounded-full w-full" />
              <div className="h-1 bg-white/70 rounded-full w-2/3" />
            </div>
          </div>
        </div>

        {/* Split Action Button (CHOOSE FILES | Chevron) */}
        <div ref={dropdownRef} className="relative inline-flex max-w-full items-stretch shadow-md hover:shadow-lg rounded-xl transition-all">
          {/* Main Select Button */}
          <button
            type="button"
            onClick={openFileBrowser}
            className={`flex items-center gap-2 sm:gap-2.5 px-4 sm:px-8 py-3.5 sm:py-4 rounded-l-xl ${colors.btn} font-extrabold text-xs sm:text-base tracking-wide uppercase transition-all cursor-pointer`}
          >
            <FilePlus className="w-5 h-5 text-white" />
            <span>{buttonText}</span>
          </button>

          {/* Divider */}
          <div className="w-px bg-white/20" />

          {/* Dropdown Toggle Button */}
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-label="Open cloud and storage options"
            aria-expanded={dropdownOpen}
            className={`flex items-center justify-center px-4 rounded-r-xl ${colors.btnDropdown} transition-colors cursor-pointer`}
          >
            <ChevronDown
              className={`w-5 h-5 text-white transition-transform duration-200 ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* Cloud Storage Dropdown Menu */}
          {dropdownOpen && (
            <div className="absolute top-full right-0 mt-2 w-56 rounded-xl bg-white shadow-2xl border border-gray-100 py-2 z-30 animate-in fade-in-50 zoom-in-95 duration-150">
              <button
                type="button"
                onClick={openFileBrowser}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 text-left transition-colors cursor-pointer"
              >
                <HardDrive className="w-4 h-4 text-gray-500" />
                <span>From Device</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  alert("Google Drive integration available soon!");
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 text-left transition-colors cursor-pointer"
              >
                <UploadCloud className="w-4 h-4 text-blue-500" />
                <span>From Google Drive</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  alert("Dropbox integration available soon!");
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 text-left transition-colors cursor-pointer"
              >
                <UploadCloud className="w-4 h-4 text-sky-500" />
                <span>From Dropbox</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  const url = prompt("Enter file URL (PDF, Word, Excel, Image):");
                  if (url) alert(`Loading from: ${url}`);
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50 text-left transition-colors cursor-pointer"
              >
                <Link2 className="w-4 h-4 text-gray-500" />
                <span>From Web URL</span>
              </button>
            </div>
          )}
        </div>

        {/* Drop Helper Text */}
        <p className="mt-4 text-xs sm:text-sm font-semibold text-gray-500 tracking-wide">
          {effectiveDropText}
        </p>

        {/* Error message */}
        {errorMessage && (
          <div className="mt-3 px-3 py-1 rounded bg-red-600 text-white text-xs font-medium shadow-xs">
            {errorMessage}
          </div>
        )}

        {/* Selected Files Preview List */}
        {selectedFiles.length > 0 && (
          <div className="mt-6 w-full max-w-xl bg-white/95 rounded-xl p-4 shadow-lg text-left text-gray-800">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""} selected
              </span>
              <button
                type="button"
                onClick={clearAll}
                className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {selectedFiles.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-100 text-xs"
                >
                  <div className="flex items-center gap-2 overflow-hidden pr-2">
                    <FileText className="w-4 h-4 text-gray-500 shrink-0" />
                    <span className="font-semibold truncate text-gray-800">{file.name}</span>
                    <span className="text-[10px] text-gray-400 font-mono shrink-0">
                      ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => removeFile(idx, e)}
                    className="p-1 text-gray-400 hover:text-red-600 hover:bg-gray-200 rounded transition-colors"
                    title="Remove file"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Optional Process / Action Button */}
            {actionButtonText && (
              <div className="mt-3 pt-2.5 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => onActionClick?.(selectedFiles)}
                  className="px-5 py-2 rounded-lg bg-[#6e3c2e] hover:bg-[#593024] text-white text-xs font-bold tracking-wide uppercase transition-colors shadow-xs cursor-pointer"
                >
                  {actionButtonText}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default FileDropzone;

