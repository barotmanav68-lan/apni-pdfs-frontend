"use client";

import React from "react";
import { Search } from "lucide-react";

export type FilterBarFormat = "pdf" | "word" | "excel" | "image" | "convert" | "yellow" | "brand";

export interface FilterTabItem {
  id: string;
  label: string;
  count?: number;
}

export interface ToolFilterBarProps {
  /** Array of category tabs */
  tabs: FilterTabItem[];
  /** Current selected category ID */
  activeTab: string;
  /** Callback when tab is clicked */
  onTabChange: (id: string) => void;
  /** Current search input value */
  searchQuery: string;
  /** Callback when search input text changes */
  onSearchChange: (query: string) => void;
  /** Search input placeholder text */
  searchPlaceholder?: string;
  /** Color theme format (default: "pdf") */
  format?: FilterBarFormat;
  /** Count of currently matched/filtered tools */
  totalResults?: number;
  /** Optional custom container CSS */
  className?: string;
  /** Optional title to display above results */
  activeTitle?: string;
}

const FORMAT_STYLES: Record<
  FilterBarFormat,
  {
    activeTab: string;
    inactiveTabHover: string;
    searchFocus: string;
    accentText: string;
  }
> = {
  pdf: {
    activeTab: "bg-[#6e3c2e] text-white shadow-xs",
    inactiveTabHover: "hover:text-[#6e3c2e] hover:border-[#eddcd8]",
    searchFocus: "focus:border-[#6e3c2e] focus:ring-[#6e3c2e]/10",
    accentText: "text-[#6e3c2e]",
  },
  brand: {
    activeTab: "bg-[#6e3c2e] text-white shadow-xs",
    inactiveTabHover: "hover:text-[#6e3c2e] hover:border-[#eddcd8]",
    searchFocus: "focus:border-[#6e3c2e] focus:ring-[#6e3c2e]/10",
    accentText: "text-[#6e3c2e]",
  },
  word: {
    activeTab: "bg-blue-600 text-white shadow-xs",
    inactiveTabHover: "hover:text-blue-600 hover:border-blue-200",
    searchFocus: "focus:border-blue-600 focus:ring-blue-500/10",
    accentText: "text-blue-600",
  },
  excel: {
    activeTab: "bg-[#2e8016] text-white shadow-xs",
    inactiveTabHover: "hover:text-[#2e8016] hover:border-emerald-200",
    searchFocus: "focus:border-[#2e8016] focus:ring-[#2e8016]/10",
    accentText: "text-[#2e8016]",
  },
  image: {
    activeTab: "bg-amber-500 text-white shadow-xs",
    inactiveTabHover: "hover:text-amber-600 hover:border-amber-200",
    searchFocus: "focus:border-amber-500 focus:ring-amber-500/10",
    accentText: "text-amber-600",
  },
  convert: {
    activeTab: "bg-indigo-600 text-white shadow-xs",
    inactiveTabHover: "hover:text-indigo-600 hover:border-indigo-200",
    searchFocus: "focus:border-indigo-600 focus:ring-indigo-500/10",
    accentText: "text-indigo-600",
  },
  yellow: {
    activeTab: "bg-[#e5a00d] text-white shadow-xs",
    inactiveTabHover: "hover:text-[#e5a00d] hover:border-amber-200",
    searchFocus: "focus:border-[#e5a00d] focus:ring-amber-500/10",
    accentText: "text-[#e5a00d]",
  },
};

export function ToolFilterBar({
  tabs,
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search tools...",
  format = "pdf",
  totalResults,
  className = "",
  activeTitle,
}: ToolFilterBarProps) {
  const styles = FORMAT_STYLES[format] || FORMAT_STYLES.pdf;

  return (
    <div className={`w-full ${className}`}>
      {/* Top Search & Filter Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-gray-200">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? styles.activeTab
                    : `bg-white text-gray-700 border border-gray-200 ${styles.inactiveTabHover}`
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search Input Bar */}
        <div className="relative w-full md:w-80 shrink-0">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className={`w-full pl-10 pr-8 py-2.5 rounded-lg text-xs sm:text-sm bg-white border border-gray-200 focus:outline-none focus:ring-2 shadow-2xs text-gray-800 placeholder-gray-400 transition-all ${styles.searchFocus}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Active Results Summary Indicator */}
      {(typeof totalResults === "number" || searchQuery || activeTitle) && (
        <div className="flex items-center justify-between mt-4 mb-2">
          {activeTitle && (
            <h2 className="text-base sm:text-lg font-bold text-gray-900">
              {activeTitle}
              {typeof totalResults === "number" && (
                <span className="ml-2 text-xs sm:text-sm font-normal text-gray-500">
                  ({totalResults} {totalResults === 1 ? "tool" : "tools"})
                </span>
              )}
            </h2>
          )}

          {!activeTitle && typeof totalResults === "number" && (
            <div className="text-xs font-semibold text-gray-500">
              Showing <span className={`font-bold ${styles.accentText}`}>{totalResults}</span> {totalResults === 1 ? "tool" : "tools"}
            </div>
          )}

          {searchQuery && (
            <p className="text-xs text-gray-500">
              Showing results for &ldquo;<span className="font-semibold text-gray-700">{searchQuery}</span>&rdquo;
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default ToolFilterBar;

