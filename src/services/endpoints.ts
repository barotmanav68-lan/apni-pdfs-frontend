/**
 * API Endpoints mapping for DocFlow Backend
 */

export const ENDPOINTS = {
  HEALTH: "/health",

  // PDF Endpoints
  PDF: {
    MERGE: "/pdf/merge",
    SPLIT: "/pdf/split",
    INFO: "/pdf/info",
    ANNOTATE: "/pdf/annotate",
    EDIT_TEXT: "/pdf/edit-text",
    CONVERT_DOCX: "/pdf/convert/docx",
    CONVERT_HTML: "/pdf/convert/html",
    HTML_TO_PDF: "/pdf/convert/html-to-pdf",
    FROM_IMAGES: "/pdf/from-images",
  },

  // Excel Endpoints
  EXCEL: {
    MERGE: "/excel/merge",
    SPLIT: "/excel/split",
    TO_JSON: "/excel/to-json",
    FROM_JSON: "/excel/from-json",
  },

  // Image Endpoints
  IMAGE: {
    MERGE: "/image/merge",
    SPLIT: "/image/split",
    COMPRESS: "/image/compress",
    EDIT: "/image/edit",
    TO_PDF: "/image/to-pdf",
    JPG_TO_PNG: "/image/jpg-to-png",
    PNG_TO_JPG: "/image/png-to-jpg",
    TO_WEBP: "/image/to-webp",
    WEBP_TO_JPG: "/image/webp-to-jpg",
  },

  // Word Endpoints
  WORD: {
    MERGE: "/word/merge",
    SPLIT: "/word/split",
    CONVERT_HTML: "/word/convert/html",
    CONVERT_DOCX: "/word/convert/docx",
    CONVERT_PDF: "/word/convert/pdf",
  },

  // WhatsApp / Social
  WA: {
    UPLOAD: "/wa/upload",
  },
} as const;

