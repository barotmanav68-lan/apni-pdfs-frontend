import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    // ── Home ──────────────────────────────────────────────────────────────
    { url: SITE_URL, lastModified, priority: 1.0 },

    // ── Static / info pages ───────────────────────────────────────────────
    { url: `${SITE_URL}/contact`, lastModified, priority: 0.4 },
    { url: `${SITE_URL}/faq`, lastModified, priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified, priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified, priority: 0.3 },

    // ── Tool-category hubs ────────────────────────────────────────────────
    { url: `${SITE_URL}/pdf-tools`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/word-tools`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/excel-tools`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/image-tools`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/convert-tools`, lastModified, priority: 0.7 },

    // ── PDF tools ─────────────────────────────────────────────────────────
    { url: `${SITE_URL}/merge-pdf`, lastModified, priority: 0.9 },
    { url: `${SITE_URL}/split-pdf`, lastModified, priority: 0.9 },
    { url: `${SITE_URL}/edit-pdf`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/pdf-to-word`, lastModified, priority: 0.9 },
    { url: `${SITE_URL}/image-to-pdf`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/jpg-to-pdf`, lastModified, priority: 0.8 },

    // ── Word tools ────────────────────────────────────────────────────────
    { url: `${SITE_URL}/word-to-pdf`, lastModified, priority: 0.9 },
    { url: `${SITE_URL}/merge-word`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/split-word`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/edit-word`, lastModified, priority: 0.7 },

    // ── Excel tools ───────────────────────────────────────────────────────
    { url: `${SITE_URL}/merge-excel`, lastModified, priority: 0.8 },
    { url: `${SITE_URL}/split-excel`, lastModified, priority: 0.8 },

    // ── Image tools ───────────────────────────────────────────────────────
    { url: `${SITE_URL}/jpg-to-png`, lastModified, priority: 0.7 },
    { url: `${SITE_URL}/png-to-jpg`, lastModified, priority: 0.7 },
    { url: `${SITE_URL}/image-to-webp`, lastModified, priority: 0.7 },
    { url: `${SITE_URL}/webp-to-jpg`, lastModified, priority: 0.7 },
    { url: `${SITE_URL}/merge-images`, lastModified, priority: 0.7 },
    { url: `${SITE_URL}/split-image`, lastModified, priority: 0.7 },

    // ── Chat tools ────────────────────────────────────────────────────────
    { url: `${SITE_URL}/chats`, lastModified, priority: 0.8 },
  ];
}
