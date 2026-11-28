import React from "react";
import Link from "next/link";

export type ToolFormat = "pdf" | "word" | "excel" | "image" | "convert" | "default";

export interface ToolCardProps {
  title: string;
  description: string;
  href?: string;
  onClick?: (event: React.MouseEvent) => void;
  format?: ToolFormat;
  icon?: React.ReactNode;
  badge?: string;
  className?: string;
  children?: React.ReactNode;
}

const FORMAT_CONFIGS: Record<
  ToolFormat,
  {
    bgIcon: string;
    textIcon: string;
    borderIcon: string;
    hoverBorder: string;
    badgeBg: string;
    badgeText: string;
  }
> = {
  pdf: {
    bgIcon: "bg-[#fbf5f3] group-hover:bg-[#6e3c2e]",
    textIcon: "text-[#6e3c2e] group-hover:text-white",
    borderIcon: "border-[#eddcd8]",
    hoverBorder: "hover:border-[#6e3c2e]/40",
    badgeBg: "bg-[#f2f9f0]",
    badgeText: "text-[#2e8016]",
  },
  word: {
    bgIcon: "bg-blue-50 group-hover:bg-blue-600",
    textIcon: "text-blue-600 group-hover:text-white",
    borderIcon: "border-blue-100",
    hoverBorder: "hover:border-blue-200",
    badgeBg: "bg-blue-100",
    badgeText: "text-blue-700",
  },
  excel: {
    bgIcon: "bg-emerald-50 group-hover:bg-emerald-600",
    textIcon: "text-emerald-600 group-hover:text-white",
    borderIcon: "border-emerald-100",
    hoverBorder: "hover:border-emerald-200",
    badgeBg: "bg-emerald-100",
    badgeText: "text-emerald-700",
  },
  image: {
    bgIcon: "bg-amber-50 group-hover:bg-amber-500",
    textIcon: "text-amber-600 group-hover:text-white",
    borderIcon: "border-amber-100",
    hoverBorder: "hover:border-amber-200",
    badgeBg: "bg-amber-100",
    badgeText: "text-amber-800",
  },
  convert: {
    bgIcon: "bg-indigo-50 group-hover:bg-indigo-600",
    textIcon: "text-indigo-600 group-hover:text-white",
    borderIcon: "border-indigo-100",
    hoverBorder: "hover:border-indigo-200",
    badgeBg: "bg-indigo-100",
    badgeText: "text-indigo-700",
  },
  default: {
    bgIcon: "bg-gray-100 group-hover:bg-gray-800",
    textIcon: "text-gray-700 group-hover:text-white",
    borderIcon: "border-gray-200",
    hoverBorder: "hover:border-gray-300",
    badgeBg: "bg-gray-100",
    badgeText: "text-gray-800",
  },
};

function DefaultFormatIcon({ format }: { format: ToolFormat }) {
  switch (format) {
    case "pdf":
      return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      );
    case "word":
      return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      );
    case "excel":
      return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M3 10h18M3 14h18m-9-4v8m-7 4h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      );
    case "image":
      return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      );
    case "convert":
      return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
          />
        </svg>
      );
    default:
      return (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M13 10V3L4 14h7v7l9-11h-7z"
          />
        </svg>
      );
  }
}

export function ToolCard({
  title,
  description,
  href,
  onClick,
  format = "default",
  icon,
  badge,
  className = "",
  children,
}: ToolCardProps) {
  const config = FORMAT_CONFIGS[format];

  const content = (
    <>
      <div className="flex items-start justify-between gap-3 mb-4">
        {/* Tool Icon */}
        <div
          className={`flex items-center justify-center w-12 h-12 rounded-xl border transition-all duration-200 ${config.bgIcon} ${config.textIcon} ${config.borderIcon}`}
        >
          {icon || <DefaultFormatIcon format={format} />}
        </div>

        {/* Optional Badge (AI, Popular, New, etc.) */}
        {badge && (
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full tracking-wide uppercase ${config.badgeBg} ${config.badgeText}`}
          >
            {badge}
          </span>
        )}
      </div>

      {/* Tool Title */}
      <h3 className="text-base font-bold text-gray-900 group-hover:text-gray-950 transition-colors leading-snug">
        {title}
      </h3>

      {/* Tool Description */}
      <p className="mt-1.5 text-xs text-gray-500 leading-relaxed line-clamp-2">
        {description}
      </p>

      {/* Optional custom children */}
      {children && <div className="mt-4 pt-3 border-t border-gray-100">{children}</div>}
    </>
  );

  const baseCardStyles = `group relative flex flex-col justify-between text-left p-5 rounded-2xl bg-white border border-gray-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer ${config.hoverBorder} ${className}`;

  if (href) {
    return (
      <Link href={href} className={baseCardStyles}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseCardStyles}>
        {content}
      </button>
    );
  }

  return <div className={baseCardStyles}>{content}</div>;
}

export default ToolCard;

