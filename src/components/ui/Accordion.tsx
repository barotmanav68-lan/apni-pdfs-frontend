"use client";

import React, { useState, createContext, useContext } from "react";
import { ChevronDown } from "lucide-react";

interface AccordionContextType {
  openItems: string[];
  toggleItem: (value: string) => void;
  allowMultiple?: boolean;
}

const AccordionContext = createContext<AccordionContextType | null>(null);

export interface AccordionProps {
  children: React.ReactNode;
  allowMultiple?: boolean;
  defaultValue?: string[];
  className?: string;
}

export function Accordion({
  children,
  allowMultiple = false,
  defaultValue = [],
  className = "",
}: AccordionProps) {
  const [openItems, setOpenItems] = useState<string[]>(defaultValue);

  const toggleItem = (value: string) => {
    if (allowMultiple) {
      setOpenItems((prev) =>
        prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
      );
    } else {
      setOpenItems((prev) => (prev.includes(value) ? [] : [value]));
    }
  };

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem, allowMultiple }}>
      <div className={`space-y-3 ${className}`}>{children}</div>
    </AccordionContext.Provider>
  );
}

const AccordionItemContext = createContext<{ value: string; isOpen: boolean } | null>(null);

export interface AccordionItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export function AccordionItem({ value, children, className = "" }: AccordionItemProps) {
  const context = useContext(AccordionContext);
  if (!context) throw new Error("AccordionItem must be used within an Accordion");

  const isOpen = context.openItems.includes(value);

  return (
    <AccordionItemContext.Provider value={{ value, isOpen }}>
      <div
        className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
          isOpen
            ? "bg-white border-[#eddcd8] shadow-md ring-1 ring-[#6e3c2e]/10"
            : "bg-white/80 border-gray-200/80 hover:border-gray-300 hover:bg-white shadow-2xs"
        } ${className}`}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}

export interface AccordionTriggerProps {
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export function AccordionTrigger({ children, className = "", icon }: AccordionTriggerProps) {
  const accordionContext = useContext(AccordionContext);
  const itemContext = useContext(AccordionItemContext);

  if (!accordionContext || !itemContext) {
    throw new Error("AccordionTrigger must be used within Accordion and AccordionItem");
  }

  const { toggleItem } = accordionContext;
  const { value, isOpen } = itemContext;

  return (
    <button
      type="button"
      onClick={() => toggleItem(value)}
      aria-expanded={isOpen}
      className={`w-full flex items-center justify-between p-5 sm:p-6 text-left font-bold text-gray-900 cursor-pointer transition-colors ${
        isOpen ? "text-[#6e3c2e]" : "hover:text-[#6e3c2e]"
      } ${className}`}
    >
      <div className="flex items-center gap-3 pr-4">
        {icon}
        <span className="text-base sm:text-lg leading-snug">{children}</span>
      </div>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
          isOpen ? "bg-[#fbf5f3] text-[#6e3c2e] rotate-180" : "bg-gray-100 text-gray-500"
        }`}
      >
        <ChevronDown className="w-4 h-4" />
      </div>
    </button>
  );
}

export interface AccordionContentProps {
  children: React.ReactNode;
  className?: string;
}

export function AccordionContent({ children, className = "" }: AccordionContentProps) {
  const itemContext = useContext(AccordionItemContext);
  if (!itemContext) throw new Error("AccordionContent must be used within AccordionItem");

  const { isOpen } = itemContext;

  if (!isOpen) return null;

  return (
    <div
      className={`px-5 sm:px-6 pb-6 pt-1 text-sm sm:text-base text-gray-600 leading-relaxed border-t border-gray-100/80 animate-in fade-in-50 duration-200 ${className}`}
    >
      {children}
    </div>
  );
}

