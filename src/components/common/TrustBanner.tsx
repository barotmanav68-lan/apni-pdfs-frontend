import React from "react";
import { ShieldCheck, Lock, Sparkles } from "lucide-react";

export interface TrustBannerProps {
  item1Text?: string;
  item2Text?: string;
  item3Text?: string;
  className?: string;
}

export function TrustBanner({
  item1Text = "100% Free & Secure Document Tools",
  item2Text = "Zero-Storage Guarantee — Never Saved on Servers",
  item3Text = "No Registration or Installation Required",
  className = "",
}: TrustBannerProps) {
  return (
    <div className={`w-full border-b border-gray-100 bg-[#fbf5f3]/40 py-6 ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-gray-600">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2e8016] shrink-0" />
            <span>{item1Text}</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#6e3c2e] shrink-0" />
            <span>{item2Text}</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{item3Text}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TrustBanner;

