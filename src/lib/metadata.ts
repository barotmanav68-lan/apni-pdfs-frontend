/**
 * Shared metadata helpers for ApniPDF.
 *
 * Usage (per-page):
 *   import { buildMetadata } from "@/lib/metadata";
 *   export const metadata = buildMetadata({ title: "Merge PDF", description: "..." });
 */

import type { Metadata } from "next";

// ─── Site-wide constants ───────────────────────────────────────────────────────

export const SITE_NAME = "ApniPDF";
export const SITE_URL = "https://www.apnipdf.com"; // update when deployed
export const SITE_LOCALE = "en_US";

/** Fallback OG image used when a page doesn't supply its own */
export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/images/og-default.webp`,
  width: 1200,
  height: 630,
  alt: "ApniPDF – Free Online PDF, Word, Excel & Image Tools",
  type: "image/webp",
} as const;

/** Twitter / X card image (can be the same as OG or a separate 2:1 crop) */
export const DEFAULT_TWITTER_IMAGE = {
  url: `${SITE_URL}/images/og-default.webp`,
  width: 1200,
  height: 630,
  alt: "ApniPDF – Free Online PDF, Word, Excel & Image Tools",
} as const;

// ─── Root / default metadata ───────────────────────────────────────────────────

/**
 * Root-level metadata exported from `layout.tsx`.
 * Every page that does NOT export its own `metadata` inherits these values.
 * Pages that DO export `metadata` will merge / override these automatically
 * via Next.js's metadata inheritance chain.
 */
export const rootMetadata: Metadata = {
  // ── Basic ──────────────────────────────────────────────────────────────────
  metadataBase: new URL(SITE_URL),

  title: {
    default: "ApniPDF – Free Online PDF, Word, Excel & Image Tools",
    // Per-page titles render as: "Merge PDF | ApniPDF"
    template: "%s | ApniPDF",
  },

  description:
    "ApniPDF is a 100% free online document suite. Merge, split, compress, convert and edit PDFs, Word files, Excel spreadsheets and images — no signup required, fully private.",

  keywords: [
    "PDF tools",
    "free PDF converter",
    "merge PDF",
    "split PDF",
    "compress PDF",
    "PDF to Word",
    "Word to PDF",
    "Excel to PDF",
    "image to PDF",
    "remove background",
    "compress image",
    "online document editor",
    "apnipdf",
  ],

  // ── Robots / indexing ──────────────────────────────────────────────────────
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // ── Canonical / alternate ──────────────────────────────────────────────────
  alternates: {
    canonical: "/",
  },

  // ── Open Graph ────────────────────────────────────────────────────────────
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "ApniPDF – Free Online PDF, Word, Excel & Image Tools",
    description:
      "Merge, split, compress, convert and edit PDFs, Word, Excel and images online for free. No signup. 100% private. Lightning fast.",
    images: [DEFAULT_OG_IMAGE],
  },

  // ── Twitter / X Card ──────────────────────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    site: "@apnipdf", // update with real handle
    creator: "@apnipdf",
    title: "ApniPDF – Free Online PDF, Word, Excel & Image Tools",
    description:
      "Merge, split, compress, convert and edit PDFs, Word, Excel and images online for free. No signup. 100% private.",
    images: [DEFAULT_TWITTER_IMAGE],
  },

  // ── App / PWA hints ───────────────────────────────────────────────────────
  applicationName: SITE_NAME,
  referrer: "origin-when-cross-origin",
  authors: [{ name: "ApniPDF Team", url: SITE_URL }],
  creator: "ApniPDF",
  publisher: "ApniPDF",

  // ── Icons ─────────────────────────────────────────────────────────────────
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/favicon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
};

// ─── Per-page helper ───────────────────────────────────────────────────────────

interface PageMetadataOptions {
  /** Short page-level title — will be wrapped in the template: "<title> | ApniPDF" */
  title: string;
  description: string;
  /** Canonical path relative to SITE_URL, e.g. "/merge-pdf" */
  canonical?: string;
  /** Override OG image for tool-specific pages */
  ogImage?: {
    url: string;
    width?: number;
    height?: number;
    alt: string;
  };
  /** Additional keywords merged with site-wide ones */
  keywords?: string[];
  /** Set false to prevent indexing (e.g. /admin, /preview) */
  noIndex?: boolean;
}

/**
 * Builds a fully-populated `Metadata` object for a single page.
 *
 * @example
 * // src/app/merge-pdf/page.tsx
 * export const metadata = buildMetadata({
 *   title: "Merge PDF",
 *   description: "Combine multiple PDF files into one document online, free.",
 *   canonical: "/merge-pdf",
 * });
 */
export function buildMetadata({
  title,
  description,
  canonical = "/",
  ogImage,
  keywords = [],
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const image = ogImage
    ? { ...DEFAULT_OG_IMAGE, ...ogImage }
    : DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    keywords: [
      ...(rootMetadata.keywords as string[]),
      ...keywords,
    ],

    robots: noIndex
      ? { index: false, follow: false }
      : rootMetadata.robots,

    alternates: {
      canonical,
    },

    openGraph: {
      ...(rootMetadata.openGraph as object),
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `${SITE_URL}${canonical}`,
      images: [image],
    },

    twitter: {
      ...(rootMetadata.twitter as object),
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [{ url: image.url, width: image.width, height: image.height, alt: image.alt }],
    },
  };
}
