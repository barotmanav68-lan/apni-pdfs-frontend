"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import FileDropzone from "@/components/common/FileDropzone";
import ToolCard from "@/components/common/ToolCard";
import { excelService, httpService } from "@/services";
import {
  JsonLd,
  buildWebApplicationSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildHowToSchema,
} from "@/lib/jsonld";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/Accordion";
import {
  Sparkles,
  ShieldCheck,
  Lock,
  Zap,
  Download,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  FileText,
  RotateCcw,
  Search,
  Files,
} from "lucide-react";

const RELATED_TOOLS = [
  {
    title: "Merge Sheets",
    description: "Combine multiple Excel workbooks into one unified spreadsheet.",
    href: "/merge-excel",
    format: "excel" as const,
  },
  {
    title: "Split Sheets",
    description: "Separate Excel sheets into individual workbook files.",
    href: "/split-excel",
    format: "excel" as const,
  },
];

const EDIT_EXCEL_JSON_LD = [
  buildWebApplicationSchema({
    name: "Edit Spreadsheet Online",
    description: "View and edit Excel (XLSX, XLS) and CSV spreadsheets directly in your browser. Add rows, amend columns, update formulas, and export with zero storage.",
    path: "/excel",
    features: ["Interactive Table Grid", "Row & Column management", "XLSX and CSV export", "Client-side privacy guarantee"],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Excel Tools", path: "/excel-tools" },
    { name: "Edit Spreadsheet", path: "/excel" },
  ]),
  buildHowToSchema({
    name: "How to Edit an Excel Spreadsheet Online",
    description: "Open and modify spreadsheets in your browser without Microsoft Office.",
    steps: [
      { name: "Upload Spreadsheet", text: "Select or drop your XLSX, XLS, or CSV file." },
      { name: "Edit Cells & Table", text: "Modify cell contents, add or remove rows and columns in the interactive grid." },
      { name: "Download Updated File", text: "Click Download Excel to export your updated workbook." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Can I edit XLSX spreadsheets without Microsoft Office installed?",
      answer: "Yes. ApniPDF parses and renders spreadsheet data directly in your web browser with no desktop software or plugins required.",
    },
    {
      question: "Will formulas and data types be preserved?",
      answer: "Yes. Tabular structure, column names, numerical values, and row orders are fully maintained when exporting.",
    },
    {
      question: "Is my spreadsheet data stored on your servers?",
      answer: "Never. All data parsing occurs within temporary in-memory sessions under our Zero-Storage Guarantee.",
    },
  ]),
];

export default function ExcelEditorPage() {
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>(["Sheet1"]);
  const [activeSheet, setActiveSheet] = useState<string>("Sheet1");
  const [sheetsData, setSheetsData] = useState<Record<string, (string | number)[][]>>({
    Sheet1: [],
  });

  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Check for any file passed from /excel-tools or other routes
  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).__PENDING_EXCEL_FILE__) {
      const pendingFile: File = (window as any).__PENDING_EXCEL_FILE__;
      (window as any).__PENDING_EXCEL_FILE__ = null;
      handleFilesSelected([pendingFile]);
    }
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      setActiveFile(file);
      setIsLoadingFile(true);
      setErrorMessage(null);

      let parsedSheets: Record<string, (string | number)[][]> = {};

      // 1. Try backend Excel-to-JSON parser
      try {
        const res = await excelService.toJson(file);
        if (res && res.sheets && Object.keys(res.sheets).length > 0) {
          parsedSheets = res.sheets;
        }
      } catch (err: any) {
        console.warn("Backend Excel parsing unavailable, attempting client-side CSV parsing:", err);
      }

      // 2. Client-side fallback if CSV or backend offline
      if (Object.keys(parsedSheets).length === 0) {
        try {
          const text = await file.text();
          const rows = text
            .split(/\r?\n/)
            .filter((line) => line.trim().length > 0)
            .map((line) => {
              // Simple CSV line parser
              const cells: string[] = [];
              let cur = "";
              let inQuotes = false;
              for (let i = 0; i < line.length; i++) {
                const char = line[i];
                if (char === '"') {
                  inQuotes = !inQuotes;
                } else if (char === "," && !inQuotes) {
                  cells.push(cur.trim());
                  cur = "";
                } else {
                  cur += char;
                }
              }
              cells.push(cur.trim());
              return cells;
            });

          if (rows.length > 0) {
            parsedSheets = { Sheet1: rows };
          }
        } catch (csvErr) {
          console.warn("Client CSV parser also failed:", csvErr);
        }
      }

      if (Object.keys(parsedSheets).length > 0) {
        setSheetsData(parsedSheets);
        const keys = Object.keys(parsedSheets);
        setSheetNames(keys);
        setActiveSheet(keys[0]);
      } else {
        // Fallback default grid
        setSheetsData({ Sheet1: [["Column 1", "Column 2", "Column 3"], ["", "", ""]] });
        setSheetNames(["Sheet1"]);
        setActiveSheet("Sheet1");
      }

      setIsLoadingFile(false);
    }
  };

  const currentSheetData = sheetsData[activeSheet] || [];

  const handleCellChange = (rowIndex: number, colIndex: number, value: string) => {
    setSheetsData((prev) => {
      const current = prev[activeSheet] || [];
      const updated = current.map((row, rIdx) => {
        if (rIdx === rowIndex) {
          const newRow = [...row];
          newRow[colIndex] = value;
          return newRow;
        }
        return row;
      });
      return { ...prev, [activeSheet]: updated };
    });
  };

  const handleAddRow = () => {
    setSheetsData((prev) => {
      const current = prev[activeSheet] || [];
      const colCount = current.length > 0 ? current[0].length : 4;
      const newRow = new Array(colCount).fill("");
      return { ...prev, [activeSheet]: [...current, newRow] };
    });
  };

  const handleAddColumn = () => {
    setSheetsData((prev) => {
      const current = prev[activeSheet] || [];
      const colLetter = String.fromCharCode(65 + (current.length > 0 ? current[0].length : 0));
      const updated = current.map((row, idx) => [
        ...row,
        idx === 0 ? `Column ${colLetter}` : "",
      ]);
      return { ...prev, [activeSheet]: updated };
    });
  };

  const handleDeleteRow = (rowIndex: number) => {
    setSheetsData((prev) => {
      const current = prev[activeSheet] || [];
      if (current.length <= 1) return prev; // Keep at least header row
      const updated = current.filter((_, idx) => idx !== rowIndex);
      return { ...prev, [activeSheet]: updated };
    });
  };

  const handleDeleteColumn = (colIndex: number) => {
    setSheetsData((prev) => {
      const current = prev[activeSheet] || [];
      if (current.length === 0 || current[0].length <= 1) return prev;
      const updated = current.map((row) => row.filter((_, idx) => idx !== colIndex));
      return { ...prev, [activeSheet]: updated };
    });
  };

  const handleExportXlsx = async () => {
    setIsExporting(true);
    setErrorMessage(null);
    try {
      const blob = await excelService.fromJson(currentSheetData, activeSheet);
      const fileName = (activeFile ? activeFile.name.replace(/\.[^/.]+$/, "") : "spreadsheet") + "_edited.xlsx";
      httpService.downloadBlob(blob, fileName);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err: any) {
      console.error("Export to Excel failed:", err);
      // Fallback CSV export directly in browser
      handleExportCsv();
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportCsv = () => {
    try {
      const csvContent = currentSheetData
        .map((row) =>
          row
            .map((cell) => {
              const str = String(cell ?? "");
              return str.includes(",") || str.includes('"') || str.includes("\n")
                ? `"${str.replace(/"/g, '""')}"`
                : str;
            })
            .join(",")
        )
        .join("\r\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const fileName = (activeFile ? activeFile.name.replace(/\.[^/.]+$/, "") : "spreadsheet") + "_edited.csv";
      httpService.downloadBlob(blob, fileName);
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err: any) {
      setErrorMessage("Failed to export spreadsheet data.");
    }
  };

  const resetEditor = () => {
    setActiveFile(null);
    setSheetsData({ Sheet1: [] });
  };

  const isEditorActive = Boolean(activeFile);

  // Filter rows for search
  const filteredRows = currentSheetData.slice(1).filter((row) => {
    if (!searchQuery.trim()) return true;
    return row.some((cell) =>
      String(cell).toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={EDIT_EXCEL_JSON_LD} />

      {/* BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-gray-100 py-3.5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500 font-semibold">
            <Link href="/" className="hover:text-[#2e8016] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/excel-tools" className="hover:text-[#2e8016] transition-colors">
              Excel Tools
            </Link>
            <span>/</span>
            <span className="text-[#2e8016] font-bold">Edit Spreadsheet</span>
          </nav>
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2f9f0] text-[#2e8016] border border-[#d4ecd0] mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>Online Spreadsheet Studio</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Edit <span className="text-[#2e8016] underline decoration-[#2e8016]/40 underline-offset-4">Excel</span> Online
        </h1>
        <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Open, view, and edit XLSX, XLS, and CSV spreadsheets in your browser. Add rows, manage columns, amend data cells, and export for free.
        </p>

        {/* Feature Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs sm:text-sm font-semibold text-gray-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#2e8016]" />
            <span>256-Bit SSL Encrypted</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#6e3c2e]" />
            <span>Zero-Storage Guarantee</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#2e8016]" />
            <span>High-Speed Table Parsing</span>
          </div>
        </div>
      </section>

      {/* UPLOAD / DROPZONE SECTION */}
      {!isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-14 max-w-5xl">
          <FileDropzone
            colorScheme="excel"
            buttonText="CHOOSE EXCEL FILE"
            dropText="or drop your XLSX, XLS, or CSV file here to begin editing"
            accept=".xlsx,.xls,.csv,.ods"
            multiple={false}
            onFilesSelected={handleFilesSelected}
          />
        </section>
      )}

      {/* INTERACTIVE SPREADSHEET EDITOR STUDIO */}
      {isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-16 max-w-6xl">
          {/* Top Editor Toolbar */}
          <div className="bg-white rounded-t-2xl border border-gray-200 border-b-0 shadow-sm p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Document metadata info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#2e8016]/10 text-[#2e8016] flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 truncate max-w-xs sm:max-w-md">
                    {activeFile?.name}
                  </h3>
                  <p className="text-xs text-gray-500 font-medium mt-0.5">
                    {currentSheetData.length > 0 ? `${currentSheetData.length - 1} Rows` : "0 Rows"} •{" "}
                    {currentSheetData.length > 0 ? `${currentSheetData[0].length} Columns` : "0 Columns"}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={resetEditor}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Upload another file"
                >
                  <Upload className="w-3.5 h-3.5 text-gray-500" />
                  <span className="hidden sm:inline">Change File</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Download as CSV"
                >
                  <Files className="w-3.5 h-3.5 text-gray-500" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportXlsx}
                  disabled={isExporting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#2e8016] hover:bg-[#256812] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isExporting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Exporting XLSX...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download Excel</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Grid Operations Bar */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
              {/* Sheet Tabs */}
              {sheetNames.length > 1 && (
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                  {sheetNames.map((sheet) => (
                    <button
                      key={sheet}
                      type="button"
                      onClick={() => setActiveSheet(sheet)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        activeSheet === sheet
                          ? "bg-white text-[#2e8016] shadow-xs"
                          : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {sheet}
                    </button>
                  ))}
                </div>
              )}

              {/* Grid Manipulation Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#2e8016]" />
                  <span>Add Row</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddColumn}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#2e8016]" />
                  <span>Add Column</span>
                </button>
              </div>

              {/* Search Filter Input */}
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter table rows..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#2e8016] focus:bg-white transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Interactive Table Grid */}
          <div className="bg-white rounded-b-2xl border border-gray-200 border-t-0 shadow-sm overflow-hidden">
            {isLoadingFile ? (
              <div className="flex flex-col items-center justify-center py-24 text-gray-500">
                <div className="w-8 h-8 border-3 border-[#2e8016] border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-xs font-bold">Parsing Excel Spreadsheet...</p>
                <p className="text-[11px] text-gray-400 mt-1">Reading worksheets, rows, and columns</p>
              </div>
            ) : currentSheetData.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <FileText className="w-12 h-12 text-gray-300 mb-2" />
                <p className="text-sm font-semibold">No tabular data found</p>
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="mt-3 text-xs font-bold text-[#2e8016] hover:underline"
                >
                  Click to add your first row
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[680px] overflow-y-auto">
                <table className="w-full border-collapse text-xs text-left">
                  {/* Table Header Row */}
                  <thead className="sticky top-0 z-10 bg-gray-100 border-b border-gray-300">
                    <tr>
                      <th className="w-12 p-2.5 text-center font-mono text-[10px] text-gray-500 border-r border-gray-200 bg-gray-100">
                        #
                      </th>
                      {currentSheetData[0].map((headerCell, colIdx) => (
                        <th
                          key={colIdx}
                          className="p-2 border-r border-gray-200 font-bold text-gray-800 min-w-[140px] group relative"
                        >
                          <div className="flex items-center justify-between">
                            <input
                              type="text"
                              value={String(headerCell ?? "")}
                              onChange={(e) => handleCellChange(0, colIdx, e.target.value)}
                              className="w-full bg-transparent font-bold text-gray-900 outline-none focus:bg-white focus:ring-1 focus:ring-[#2e8016] px-1 py-0.5 rounded"
                            />
                            <button
                              type="button"
                              onClick={() => handleDeleteColumn(colIdx)}
                              className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 p-0.5 ml-1 transition-opacity"
                              title="Delete Column"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </th>
                      ))}
                      <th className="w-12 p-2 text-center text-gray-400 font-mono text-[10px]">
                        Act
                      </th>
                    </tr>
                  </thead>

                  {/* Table Body */}
                  <tbody className="divide-y divide-gray-200">
                    {filteredRows.map((row, rIdx) => {
                      const actualRowIndex = rIdx + 1;
                      return (
                        <tr
                          key={actualRowIndex}
                          className="hover:bg-gray-50/80 transition-colors group"
                        >
                          {/* Row Number */}
                          <td className="p-2 text-center font-mono text-[10px] text-gray-400 border-r border-gray-200 bg-gray-50/50">
                            {actualRowIndex}
                          </td>

                          {/* Data Cells */}
                          {row.map((cell, colIdx) => (
                            <td key={colIdx} className="p-1 border-r border-gray-200">
                              <input
                                type="text"
                                value={String(cell ?? "")}
                                onChange={(e) =>
                                  handleCellChange(actualRowIndex, colIdx, e.target.value)
                                }
                                className="w-full px-2 py-1 bg-transparent text-gray-800 outline-none focus:bg-white focus:ring-1 focus:ring-[#2e8016] rounded transition-all"
                              />
                            </td>
                          ))}

                          {/* Row Actions */}
                          <td className="p-1 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(actualRowIndex)}
                              className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-all cursor-pointer"
                              title="Delete Row"
                            >
                              <Trash2 className="w-3 h-3 mx-auto" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Bottom Status Ribbon */}
            <div className="bg-gray-50 border-t border-gray-200 px-4 py-2 flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-4">
                <span>Active Sheet: <strong className="text-gray-900">{activeSheet}</strong></span>
                <span>Total Rows: <strong className="text-gray-900">{currentSheetData.length > 0 ? currentSheetData.length - 1 : 0}</strong></span>
                <span>Columns: <strong className="text-gray-900">{currentSheetData.length > 0 ? currentSheetData[0].length : 0}</strong></span>
              </div>
              <span className="text-[11px] text-gray-400">Click any cell to edit</span>
            </div>
          </div>
        </section>
      )}

      {/* ERROR TOAST */}
      {errorMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-5 max-w-md">
          <p className="text-xs font-semibold">{errorMessage}</p>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-white/80 hover:text-white font-bold text-sm ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* SUCCESS TOAST */}
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2e8016] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5" />
          <div>
            <p className="text-xs font-bold">Spreadsheet Successfully Exported!</p>
            <p className="text-[11px] text-white/90">Your updated file has been downloaded.</p>
          </div>
        </div>
      )}

      {/* HOW TO EDIT EXCEL SPREADSHEETS IN 3 STEPS */}
      <section className="bg-white border-t border-gray-200 py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33] tracking-tight">
              How to Edit Excel Spreadsheets Online
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              No desktop software needed. View and amend spreadsheets from any browser or device.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#2e8016] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Upload Workbook</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Drop your XLSX, XLS, or CSV spreadsheet into the dropzone above to open the studio.
              </p>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#6e3c2e] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Edit Cells &amp; Columns</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Click any cell to type new data, add new rows or columns, and filter tabular records.
              </p>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#2e8016] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Export Updated Excel</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Click &ldquo;Download Excel&rdquo; to save your modified file as an XLSX or CSV file immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE APNIPDFS EXCEL STUDIO */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33] tracking-tight">
              Powerful Spreadsheet Tools
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Fast, intuitive, and private tabular data management for teams and individuals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#2e8016]/10 text-[#2e8016] flex items-center justify-center mb-4">
                <Files className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Interactive Grid</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Full table control with real-time editing, row deletion, and column expansion.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Multi-Format Support</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Seamlessly import and export between Microsoft Excel (.xlsx), older (.xls), and (.csv) formats.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Bank-Grade Privacy</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Your financial numbers and customer records never persist on servers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS */}
      <section className="py-16 bg-white border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f2f9f0] text-[#2e8016] text-xs font-bold uppercase tracking-wider mb-3">
              <HelpCircle className="w-3.5 h-3.5" />
              FAQ
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33]">
              Frequently Asked Questions About Editing Excel
            </h2>
          </div>

          <Accordion allowMultiple={false} defaultValue={["faq-1"]}>
            <AccordionItem value="faq-1">
              <AccordionTrigger>How do I edit an Excel spreadsheet online?</AccordionTrigger>
              <AccordionContent>
                Upload your file via the &ldquo;CHOOSE EXCEL FILE&rdquo; dropzone above. Once the table loads, click on any cell to amend numbers or text. Add new rows or columns using the top buttons, then click &ldquo;Download Excel&rdquo; when finished.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-2">
              <AccordionTrigger>Can I export to both XLSX and CSV?</AccordionTrigger>
              <AccordionContent>
                Yes. You can export directly to a native Microsoft Excel workbook (.xlsx) or save your tabular records as a clean comma-separated values (.csv) file.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-3">
              <AccordionTrigger>Is there any file size limit or watermarking?</AccordionTrigger>
              <AccordionContent>
                No watermarks are added. You have full access to edit and export your spreadsheets completely free.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* RELATED EXCEL TOOLS */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Explore Other Excel Tools</h2>
              <p className="text-xs text-gray-500 mt-1">Combine, split, and convert your workbooks with ease.</p>
            </div>
            <Link
              href="/excel-tools"
              className="text-xs font-bold text-[#2e8016] hover:underline flex items-center gap-1"
            >
              <span>View All Excel Tools</span>
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {RELATED_TOOLS.map((tool) => (
              <ToolCard
                key={tool.title}
                title={tool.title}
                description={tool.description}
                href={tool.href}
                format={tool.format}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
