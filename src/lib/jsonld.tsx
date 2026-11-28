import React from "react";
import { SITE_NAME, SITE_URL } from "./metadata";

/**
 * Universal JSON-LD renderer component
 */
export function JsonLd({
  schema,
}: {
  schema: Record<string, unknown> | Array<Record<string, unknown>>;
}) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Site-wide Organization schema
 */
export function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo/logo.png`,
    image: `${SITE_URL}/images/og-default.webp`,
    description:
      "ApniPDF is a 100% free online document suite. Merge, split, edit, and convert PDFs, Word files, Excel sheets, and images with a Zero-Storage Guarantee.",
    sameAs: [
      "https://twitter.com/apnipdf",
    ],
  };
}

/**
 * Site-wide WebSite schema with SearchAction
 */
export function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    image: `${SITE_URL}/images/og-default.webp`,
    description:
      "Free online PDF, Word, Excel, and image tools. Fast, secure, and private with zero server storage.",
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/pdf-tools?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

/**
 * WebApplication schema for tool pages (e.g. Merge PDF, Split Word, etc.)
 */
export function buildWebApplicationSchema({
  name,
  description,
  path,
  category = "UtilityApplication",
  features = [],
}: {
  name: string;
  description: string;
  path: string;
  category?: string;
  features?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${name} - ${SITE_NAME}`,
    description,
    url: `${SITE_URL}${path}`,
    image: `${SITE_URL}/images/og-default.webp`,
    screenshot: `${SITE_URL}/images/og-default.webp`,
    applicationCategory: category,
    operatingSystem: "All (Web Browser)",
    browserRequirements: "Requires modern JavaScript and HTML5 capable browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    featureList: [
      "Zero-Storage Guarantee: files processed in ephemeral browser RAM",
      "No registration or software download required",
      ...features,
    ],
  };
}

/**
 * BreadcrumbList schema for navigation hierarchy
 */
export function buildBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

/**
 * FAQPage schema for rich snippet accordions
 */
export function buildFaqSchema(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/**
 * HowTo schema for step-by-step guides
 */
export function buildHowToSchema({
  name,
  description,
  steps,
}: {
  name: string;
  description: string;
  steps: Array<{ name: string; text: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };
}
