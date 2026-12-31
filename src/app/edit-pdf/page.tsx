"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import FileDropzone from "@/components/common/FileDropzone";
import ToolCard from "@/components/common/ToolCard";
import { pdfService, httpService } from "@/services";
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
  Type,
  Highlighter,
  Square,
  Circle,
  Eraser,
  MousePointer,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Upload,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  Bold,
  Italic,
  Underline,
  ImageIcon,
  FileText,
  Undo,
  Redo,
  PenTool,
} from "lucide-react";

type EditorTool = "select" | "edit-text" | "text" | "highlight" | "rectangle" | "circle" | "image" | "eraser";

interface PdfTextBlock {
  id: string;
  page: number;
  str: string;
  // CSS pixels on the 672px-wide canvas
  px: number;
  py: number;
  pw: number;
  ph: number;
  pFontSize: number;
  // PDF points for PyMuPDF /pdf/edit-text
  pdfX: number;
  pdfY: number;
  pdfW: number;
  pdfH: number;
  pdfFontSize: number;
}

interface PdfTextEdit {
  id: string;
  page: number;
  pdfX: number;
  pdfY: number;
  pdfW: number;
  pdfH: number;
  pdfFontSize: number;
  originalText: string;
  newText: string;
  color: string;
  px: number;
  py: number;
  pw: number;
  ph: number;
  pFontSize: number;
}

interface TextAnnotation {
  id: string;
  type: "text";
  x: number;
  y: number;
  text: string;
  fontSize: number;
  fontFamily: string;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  color: string;
  page: number;
}

interface ImageAnnotation {
  id: string;
  type: "image";
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  page: number;
}

interface ShapeAnnotation {
  id: string;
  type: "rectangle" | "circle";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  page: number;
}

interface HighlightAnnotation {
  id: string;
  type: "highlight";
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  page: number;
}

type Annotation = TextAnnotation | ImageAnnotation | ShapeAnnotation | HighlightAnnotation;

const PALETTE_COLORS = [
  { name: "Black", value: "#1f2937" },
  { name: "Terracotta Brown", value: "#6e3c2e" },
  { name: "Forest Green", value: "#2e8016" },
  { name: "Royal Blue", value: "#2563eb" },
  { name: "Crimson Red", value: "#dc2626" },
  { name: "Highlight Yellow", value: "#eab308" },
];

const FONT_FAMILIES = [
  { name: "Sans-Serif (Arial)", value: "Arial, sans-serif" },
  { name: "Serif (Times)", value: "'Times New Roman', serif" },
  { name: "Monospace (Courier)", value: "'Courier New', monospace" },
  { name: "Georgia", value: "Georgia, serif" },
  { name: "Inter", value: "Inter, sans-serif" },
];

const RELATED_TOOLS = [
  {
    title: "Merge PDF",
    description: "Combine multiple PDF files into a single organized document.",
    href: "/merge-pdf",
    format: "pdf" as const,
  },
  {
    title: "Split PDF",
    description: "Separate specific pages or split entire documents into new files.",
    href: "/split-pdf",
    format: "pdf" as const,
  },
];

const EDIT_PDF_JSON_LD = [
  buildWebApplicationSchema({
    name: "Edit PDF",
    description: "Add annotations, highlights, text, font styling, stamps, and shapes directly to PDF files.",
    path: "/edit-pdf",
    features: ["Add text and typography", "Custom font styles & colors", "Image & Stamp insertion", "Draw shapes & highlights"],
  }),
  buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "PDF Tools", path: "/pdf-tools" },
    { name: "Edit PDF", path: "/edit-pdf" },
  ]),
  buildHowToSchema({
    name: "How to Edit a PDF Online",
    description: "Edit and annotate your PDF files directly in your web browser with zero server storage.",
    steps: [
      { name: "Upload PDF", text: "Select or drop your PDF document into the editor canvas." },
      { name: "Annotate & Edit", text: "Use text, font styling, image stamps, highlight, and shapes to modify your document." },
      { name: "Download PDF", text: "Click Download PDF to export your updated document with all changes applied." },
    ],
  }),
  buildFaqSchema([
    {
      question: "Can I add text and customize font style in my PDF?",
      answer: "Yes. You can select font size, family, bold, italic, underline, and custom colors before placing text anywhere on the page.",
    },
    {
      question: "Can I insert images, logos, or signatures into a PDF?",
      answer: "Yes. Click 'Add Image/Stamp' to upload your image or digital signature and position it on any page.",
    },
    {
      question: "Are my documents secure?",
      answer: "Yes. All modifications execute safely with our Zero-Storage Guarantee.",
    },
  ]),
];

export default function EditPdfPage() {
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [activeTool, setActiveTool] = useState<EditorTool>("edit-text");
  const [activeColor, setActiveColor] = useState<string>("#1f2937");
  const [fontSize, setFontSize] = useState<number>(16);
  const [fontFamily, setFontFamily] = useState<string>("Arial, sans-serif");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);

  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<{ width: number; height: number }>({ width: 672, height: 870 });
  const [pageCssScale, setPageCssScale] = useState<number>(1);
  const [pdfTextBlocks, setPdfTextBlocks] = useState<PdfTextBlock[]>([]);
  const [textEdits, setTextEdits] = useState<Record<string, PdfTextEdit>>({});
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);
  const [pdfRenderFailed, setPdfRenderFailed] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pdfDocRef = useRef<any>(null);
  const pdfCanvasRef = useRef<HTMLCanvasElement>(null);
  const pdfTextLayerRef = useRef<HTMLDivElement>(null);
  const renderTaskRef = useRef<any>(null);

  // Dynamic user annotations (zero static mock text)
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [history, setHistory] = useState<Annotation[][]>([]);
  const [redoStack, setRedoStack] = useState<Annotation[][]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusTextId, setFocusTextId] = useState<string | null>(null);

  // Smooth drag / resize / draw-to-size refs (direct GPU translate3d DOM updates -> 120fps, 0 re-renders mid-drag)
  const dragStateRef = useRef<{
    mode: "move" | "resize";
    id: string;
    el: HTMLElement | null;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    lastDx: number;
    lastDy: number;
    snapshot: Annotation[];
    moved: boolean;
  } | null>(null);

  const drawDraftRef = useRef<{
    tool: "highlight" | "rectangle" | "circle";
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);
  const drawPreviewRef = useRef<HTMLDivElement>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const commitAnnotations = useCallback((updater: Annotation[] | ((prev: Annotation[]) => Annotation[])) => {
    setAnnotations((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      setHistory((h) => [...h.slice(-29), prev]);
      setRedoStack([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setAnnotations((curr) => {
        setRedoStack((r) => [...r, curr]);
        return previous;
      });
      setSelectedId(null);
      return h.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setAnnotations((curr) => {
        setHistory((h) => [...h, curr]);
        return next;
      });
      setSelectedId(null);
      return r.slice(0, -1);
    });
  }, []);

  // Keyboard shortcuts (Delete selected, Escape to deselect, Ctrl+Z / Ctrl+Y)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !isTyping) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y" && !isTyping) {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (e.key === "Escape") {
        setSelectedId(null);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId && !isTyping) {
        e.preventDefault();
        commitAnnotations((prev) => prev.filter((a) => a.id !== selectedId));
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, commitAnnotations, handleUndo, handleRedo]);

  // Zero-lag window-level pointer tracking via direct GPU DOM mutation (committed to state once on pointerup)
  useEffect(() => {
    const scale = zoomLevel / 100;
    let rafId: number | null = null;
    let pendingEvent: { clientX: number; clientY: number } | null = null;

    const flushMove = () => {
      rafId = null;
      const ev = pendingEvent;
      pendingEvent = null;
      if (!ev) return;

      if (dragStateRef.current) {
        const st = dragStateRef.current;
        const dx = (ev.clientX - st.startClientX) / scale;
        const dy = (ev.clientY - st.startClientY) / scale;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) st.moved = true;
        st.lastDx = dx;
        st.lastDy = dy;

        if (st.el) {
          if (st.mode === "move") {
            const clampedDx = Math.max(-st.origX, Math.round(dx));
            const clampedDy = Math.max(-st.origY, Math.round(dy));
            st.el.style.transform = `translate3d(${clampedDx}px, ${clampedDy}px, 0)`;
          } else if (st.mode === "resize") {
            st.el.style.width = `${Math.max(24, Math.round(st.origW + dx))}px`;
            st.el.style.height = `${Math.max(16, Math.round(st.origH + dy))}px`;
          }
        }
        return;
      }

      if (drawDraftRef.current && canvasRef.current && drawPreviewRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const cx = Math.max(0, Math.round((ev.clientX - rect.left) / scale));
        const cy = Math.max(0, Math.round((ev.clientY - rect.top) / scale));
        drawDraftRef.current.currentX = cx;
        drawDraftRef.current.currentY = cy;

        const pv = drawPreviewRef.current;
        const d = drawDraftRef.current;
        pv.style.display = "block";
        pv.style.left = `${Math.min(d.startX, cx)}px`;
        pv.style.top = `${Math.min(d.startY, cy)}px`;
        pv.style.width = `${Math.max(4, Math.abs(cx - d.startX))}px`;
        pv.style.height = `${Math.max(4, Math.abs(cy - d.startY))}px`;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current && !drawDraftRef.current) return;
      pendingEvent = { clientX: e.clientX, clientY: e.clientY };
      if (rafId === null) {
        rafId = requestAnimationFrame(flushMove);
      }
    };

    const onPointerUp = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      pendingEvent = null;

      if (dragStateRef.current) {
        const st = dragStateRef.current;
        dragStateRef.current = null;
        if (st.el) {
          st.el.style.transform = "";
        }
        if (st.moved) {
          const dx = st.lastDx;
          const dy = st.lastDy;
          commitAnnotations((prev) =>
            prev.map((a) => {
              if (a.id !== st.id) return a;
              if (st.mode === "move") {
                return {
                  ...a,
                  x: Math.max(0, Math.round(st.origX + dx)),
                  y: Math.max(0, Math.round(st.origY + dy)),
                };
              }
              if (st.mode === "resize" && "width" in a) {
                return {
                  ...a,
                  width: Math.max(24, Math.round(st.origW + dx)),
                  height: Math.max(16, Math.round(st.origH + dy)),
                };
              }
              return a;
            })
          );
        }
        return;
      }

      if (drawDraftRef.current) {
        const d = drawDraftRef.current;
        drawDraftRef.current = null;
        if (drawPreviewRef.current) {
          drawPreviewRef.current.style.display = "none";
        }

        const rawW = Math.abs(d.currentX - d.startX);
        const rawH = Math.abs(d.currentY - d.startY);
        const isClickOnly = rawW < 8 && rawH < 8;

        const id = `${d.tool}-${Date.now()}`;
        if (d.tool === "highlight") {
          const newHighlight: HighlightAnnotation = {
            id,
            type: "highlight",
            x: isClickOnly ? Math.max(20, d.startX - 100) : Math.min(d.startX, d.currentX),
            y: isClickOnly ? Math.max(10, d.startY - 11) : Math.min(d.startY, d.currentY),
            width: isClickOnly ? 200 : Math.max(24, rawW),
            height: isClickOnly ? 22 : Math.max(14, rawH),
            color: activeColor === "#1f2937" ? "#fef08a" : activeColor,
            page: currentPage,
          };
          commitAnnotations((prev) => [...prev, newHighlight]);
          setSelectedId(id);
        } else {
          const defaultW = d.tool === "rectangle" ? 140 : 100;
          const defaultH = d.tool === "rectangle" ? 80 : 100;
          const newShape: ShapeAnnotation = {
            id,
            type: d.tool,
            x: isClickOnly ? Math.max(20, d.startX - defaultW / 2) : Math.min(d.startX, d.currentX),
            y: isClickOnly ? Math.max(20, d.startY - defaultH / 2) : Math.min(d.startY, d.currentY),
            width: isClickOnly ? defaultW : Math.max(20, rawW),
            height: isClickOnly ? defaultH : Math.max(20, rawH),
            color: activeColor,
            page: currentPage,
          };
          commitAnnotations((prev) => [...prev, newShape]);
          setSelectedId(id);
        }
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [zoomLevel, activeColor, currentPage, commitAnnotations]);

  // Helper to update selected annotation style live when toolbar controls change
  const updateSelectedStyle = (patch: Partial<TextAnnotation> & { color?: string }) => {
    if (!selectedId) return;
    setAnnotations((prev) =>
      prev.map((a) => {
        if (a.id !== selectedId) return a;
        if (a.type === "text") return { ...a, ...patch };
        if (patch.color && "color" in a) return { ...a, color: patch.color };
        return a;
      })
    );
  };

  // Render current PDF page smoothly onto high-DPI canvas via pdfjs-dist
  const renderPdfPage = useCallback(async (pageNum: number) => {
    const doc = pdfDocRef.current;
    const canvas = pdfCanvasRef.current;
    if (!doc || !canvas) return;

    try {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore cancellation error
        }
        renderTaskRef.current = null;
      }

      setIsRenderingPage(true);
      const page = await doc.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const targetWidth = 672;
      const cssScale = targetWidth / baseViewport.width;
      const targetHeight = Math.round(baseViewport.height * cssScale);

      setPageSize({ width: targetWidth, height: targetHeight });
      setPageCssScale(cssScale);

      const dpr =
        typeof window !== "undefined"
          ? window.innerWidth < 768
            ? Math.min(window.devicePixelRatio || 1, 1.5)
            : Math.min(window.devicePixelRatio || 1, 2)
          : 1;
      const renderViewport = page.getViewport({ scale: cssScale * dpr });

      canvas.width = Math.floor(renderViewport.width);
      canvas.height = Math.floor(renderViewport.height);

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const task = page.render({ canvasContext: ctx, viewport: renderViewport });
      renderTaskRef.current = task;
      await task.promise;
      renderTaskRef.current = null;

      // Render selectable PDF text layer + extract clickable text blocks for EditMyPDF-style inline editing
      if (pdfTextLayerRef.current) {
        const textLayerEl = pdfTextLayerRef.current;
        textLayerEl.innerHTML = "";
        try {
          const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
          const textContent = await page.getTextContent();
          const cssViewport = page.getViewport({ scale: cssScale });
          const textLayer = new pdfjs.TextLayer({
            textContentSource: textContent,
            container: textLayerEl,
            viewport: cssViewport,
          });
          await textLayer.render();

          // Group adjacent text items into clean visual lines so tapping/clicking edits whole lines smoothly
          const rawItems: Array<{
            str: string;
            pdfX: number;
            pdfY: number;
            pdfW: number;
            pdfH: number;
            pdfFontSize: number;
          }> = [];
          const items = (textContent.items || []) as Array<any>;
          items.forEach((item) => {
            if (!item || typeof item.str !== "string" || !item.str.trim()) return;
            const tx = item.transform; // [a, b, c, d, e, f]
            const pdfFontSize = Math.max(6, Math.hypot(tx[2], tx[3]) || Math.abs(tx[0]) || 12);
            const pdfW = Math.max(8, item.width || item.str.length * pdfFontSize * 0.55);
            const pdfH = Math.max(pdfFontSize * 1.15, item.height || pdfFontSize * 1.15);
            const pdfX = tx[4];
            const pdfY = baseViewport.height - tx[5] - pdfFontSize * 0.88;
            rawItems.push({ str: item.str, pdfX, pdfY, pdfW, pdfH, pdfFontSize });
          });

          const blocks: PdfTextBlock[] = [];
          for (const cur of rawItems) {
            const prev = blocks[blocks.length - 1];
            const sameLine =
              prev &&
              Math.abs(cur.pdfY - prev.pdfY) <= Math.max(prev.pdfFontSize, cur.pdfFontSize) * 0.45 &&
              cur.pdfX - (prev.pdfX + prev.pdfW) >= -cur.pdfFontSize * 0.5 &&
              cur.pdfX - (prev.pdfX + prev.pdfW) <= cur.pdfFontSize * 1.8;

            if (sameLine) {
              const gap = cur.pdfX - (prev.pdfX + prev.pdfW);
              const needsSpace = gap > cur.pdfFontSize * 0.22 && !prev.str.endsWith(" ") && !cur.str.startsWith(" ");
              prev.str = `${prev.str}${needsSpace ? " " : ""}${cur.str}`;
              prev.pdfW = Math.max(prev.pdfW, cur.pdfX + cur.pdfW - prev.pdfX);
              prev.pdfH = Math.max(prev.pdfH, cur.pdfH);
              prev.pw = prev.pdfW * cssScale;
              prev.ph = prev.pdfH * cssScale;
            } else {
              blocks.push({
                id: `p${pageNum}-b${blocks.length}`,
                page: pageNum,
                str: cur.str,
                px: cur.pdfX * cssScale,
                py: cur.pdfY * cssScale,
                pw: cur.pdfW * cssScale,
                ph: cur.pdfH * cssScale,
                pFontSize: cur.pdfFontSize * cssScale,
                pdfX: cur.pdfX,
                pdfY: cur.pdfY,
                pdfW: cur.pdfW,
                pdfH: cur.pdfH,
                pdfFontSize: cur.pdfFontSize,
              });
            }
          }
          setPdfTextBlocks(blocks);
        } catch {
          setPdfTextBlocks([]);
        }
      }

      setPdfRenderFailed(false);
    } catch (err: any) {
      if (err?.name !== "RenderingCancelledException") {
        console.warn("PDF.js page render error:", err);
        setPdfRenderFailed(true);
      }
    } finally {
      setIsRenderingPage(false);
    }
  }, []);

  useEffect(() => {
    if (activeFile && pdfDocRef.current) {
      renderPdfPage(currentPage);
    }
  }, [activeFile, currentPage, renderPdfPage]);

  const handleFilesSelected = async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0];
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
      if (pdfDocRef.current) {
        try {
          await pdfDocRef.current.destroy();
        } catch {
          // ignore
        }
        pdfDocRef.current = null;
      }

      const newUrl = URL.createObjectURL(file);
      setPdfUrl(newUrl);
      setActiveFile(file);
      setAnnotations([]);
      setHistory([]);
      setRedoStack([]);
      setSelectedId(null);
      setTextEdits({});
      setEditingBlockId(null);
      setPdfTextBlocks([]);
      setErrorMessage(null);
      setPdfRenderFailed(false);
      setCurrentPage(1);

      // Auto-fit zoom cleanly on mobile screens
      if (typeof window !== "undefined" && window.innerWidth < 740) {
        const fitZoom = Math.max(45, Math.min(100, Math.floor(((window.innerWidth - 48) / 672) * 100)));
        setZoomLevel(fitZoom);
      } else {
        setZoomLevel(100);
      }

      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

        // Verify /pdf-worker returns real JS (avoids poisoning PDFWorker cache if proxy intercepts it)
        let workerReady = false;
        try {
          const probe = await fetch("/pdf-worker", { method: "HEAD" });
          const ctype = probe.headers.get("content-type") || "";
          if (probe.ok && ctype.includes("javascript")) {
            pdfjs.GlobalWorkerOptions.workerSrc = "/pdf-worker";
            workerReady = true;
          }
        } catch {
          // fall back to inline bundled worker below
        }

        if (!workerReady) {
          const workerModule = await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs");
          (globalThis as any).pdfjsWorker = workerModule;
          // Minimal self-closing blob URL avoids 400/404 network errors and cleanly triggers #mainThreadWorkerMessageHandler
          const noopBlob = new Blob(["self.close();"], { type: "application/javascript" });
          pdfjs.GlobalWorkerOptions.workerSrc = URL.createObjectURL(noopBlob);
        }

        const buffer = await file.arrayBuffer();
        const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer.slice(0)) });
        const doc = await loadingTask.promise;
        pdfDocRef.current = doc;
        setTotalPages(doc.numPages || 1);
        renderPdfPage(1);
      } catch (err) {
        console.warn("PDF.js failed to load document, falling back to iframe:", err);
        setPdfRenderFailed(true);
        try {
          const info = await pdfService.getInfo(file);
          setTotalPages(info?.pages && info.pages > 0 ? info.pages : 1);
        } catch {
          setTotalPages(1);
        }
      }
    }
  };

  // Genuine tap creates text annotation (so touch scrolling never drops "Type here" accidentally)
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    if (activeTool !== "text") return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / (zoomLevel / 100));
    const y = Math.round((e.clientY - rect.top) / (zoomLevel / 100));

    const id = `text-${Date.now()}`;
    const newText: TextAnnotation = {
      id,
      type: "text",
      x,
      y,
      text: "Type here",
      fontSize,
      fontFamily,
      isBold,
      isItalic,
      isUnderline,
      color: activeColor,
      page: currentPage,
    };
    commitAnnotations((prev) => [...prev, newText]);
    setSelectedId(id);
    setFocusTextId(id);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    // Deselect when clicking blank canvas
    setSelectedId(null);
    setEditingBlockId(null);

    if (
      activeTool === "select" ||
      activeTool === "edit-text" ||
      activeTool === "text" ||
      activeTool === "eraser" ||
      activeTool === "image"
    ) {
      return;
    }

    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.round((e.clientX - rect.left) / (zoomLevel / 100));
    const y = Math.round((e.clientY - rect.top) / (zoomLevel / 100));

    if (activeTool === "highlight" || activeTool === "rectangle" || activeTool === "circle") {
      const draft = {
        tool: activeTool,
        startX: x,
        startY: y,
        currentX: x,
        currentY: y,
      };
      drawDraftRef.current = draft;
      if (drawPreviewRef.current) {
        const pv = drawPreviewRef.current;
        pv.style.display = "block";
        pv.style.left = `${x}px`;
        pv.style.top = `${y}px`;
        pv.style.width = "4px";
        pv.style.height = "4px";
        pv.style.borderRadius = activeTool === "circle" ? "9999px" : "4px";
        pv.style.border = activeTool === "highlight" ? "none" : `2px dashed ${activeColor}`;
        pv.style.backgroundColor =
          activeTool === "highlight"
            ? activeColor === "#1f2937"
              ? "#fef08a"
              : activeColor
            : "transparent";
        pv.style.opacity = activeTool === "highlight" ? "0.45" : "1";
      }
    }
  };

  const startAnnotationDrag = (
    e: React.PointerEvent,
    ann: Annotation,
    mode: "move" | "resize" = "move"
  ) => {
    e.stopPropagation();

    if (activeTool === "eraser" && mode === "move") {
      commitAnnotations((prev) => prev.filter((a) => a.id !== ann.id));
      if (selectedId === ann.id) setSelectedId(null);
      return;
    }

    setSelectedId(ann.id);
    const containerEl = (e.currentTarget as HTMLElement).closest("[data-ann-box]") as HTMLElement | null;
    dragStateRef.current = {
      mode,
      id: ann.id,
      el: containerEl,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: ann.x,
      origY: ann.y,
      origW: "width" in ann ? ann.width : 0,
      origH: "height" in ann ? ann.height : 0,
      lastDx: 0,
      lastDy: 0,
      snapshot: annotations,
      moved: false,
    };
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        const id = `img-${Date.now()}`;
        const newImage: ImageAnnotation = {
          id,
          type: "image",
          x: 100,
          y: 120,
          width: 160,
          height: 100,
          src: dataUrl,
          page: currentPage,
        };
        commitAnnotations((prev) => [...prev, newImage]);
        setSelectedId(id);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const removeAnnotation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    commitAnnotations((prev) => prev.filter((a) => a.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleTextChange = (id: string, newText: string) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id && a.type === "text" ? { ...a, text: newText } : a))
    );
  };

  const handleExport = async () => {
    if (!activeFile) return;
    setIsExporting(true);
    setErrorMessage(null);

    try {
      let currentFile: File = activeFile;
      const scale = pageCssScale || 1;
      const changedEdits = Object.values(textEdits).filter(
        (ed) => ed.newText !== ed.originalText
      );

      let resultBlob: Blob | null = null;

      try {
        // 1. Apply inline PDF text edits via backend if any
        if (changedEdits.length > 0) {
          const editPayload = changedEdits.map((ed) => ({
            page: ed.page,
            x: ed.pdfX,
            y: ed.pdfY,
            width: ed.pdfW,
            height: ed.pdfH,
            newText: ed.newText,
            color: ed.color,
            size: Math.round(ed.pdfFontSize),
          }));
          const editedBlob = await pdfService.editText(currentFile, editPayload);
          currentFile = new File([editedBlob], currentFile.name, { type: "application/pdf" });
        }

        // 2. Apply overlay annotations via backend scaled to PDF points
        if (annotations.length > 0) {
          const exportAnnotations = annotations.map((a) => {
            if (a.type === "text") {
              return {
                type: "text",
                page: Math.max(0, a.page - 1),
                x: a.x / scale,
                y: a.y / scale,
                text: a.text,
                fontSize: a.fontSize / scale,
                color: a.color,
              };
            }
            if (a.type === "image") {
              return {
                type: "image",
                page: Math.max(0, a.page - 1),
                x: a.x / scale,
                y: a.y / scale,
                width: a.width / scale,
                height: a.height / scale,
                image_base64: a.src,
              };
            }
            return {
              type: a.type,
              page: Math.max(0, a.page - 1),
              x: a.x / scale,
              y: a.y / scale,
              width: a.width / scale,
              height: a.height / scale,
              color: a.color,
            };
          });

          const formData = new FormData();
          formData.append("file", currentFile);
          formData.append("annotations", JSON.stringify(exportAnnotations));
          resultBlob = await httpService.postBlob("/pdf/annotate", formData);
        } else {
          resultBlob = currentFile;
        }
      } catch (backendErr) {
        console.warn("Backend PDF export unavailable, using client-side pdf-lib fallback:", backendErr);
        const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib");
        const bytes = await activeFile.arrayBuffer();
        const pdfDoc = await PDFDocument.load(bytes);
        const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
        const pages = pdfDoc.getPages();

        const parseHex = (hex: string) => {
          const clean = (hex || "#1f2937").replace("#", "");
          if (clean.length !== 6) return rgb(0.12, 0.16, 0.22);
          return rgb(
            parseInt(clean.slice(0, 2), 16) / 255,
            parseInt(clean.slice(2, 4), 16) / 255,
            parseInt(clean.slice(4, 6), 16) / 255
          );
        };

        for (const ed of changedEdits) {
          const page = pages[Math.max(0, ed.page - 1)];
          if (!page) continue;
          const pageH = page.getHeight();
          // Whiteout old text box and draw replacement text
          page.drawRectangle({
            x: ed.pdfX,
            y: pageH - ed.pdfY - ed.pdfH,
            width: ed.pdfW + 4,
            height: ed.pdfH + 2,
            color: rgb(1, 1, 1),
          });
          if (ed.newText) {
            page.drawText(ed.newText, {
              x: ed.pdfX,
              y: pageH - ed.pdfY - ed.pdfFontSize * 0.9,
              size: Math.max(6, ed.pdfFontSize),
              font: helvetica,
              color: parseHex(ed.color),
            });
          }
        }

        for (const ann of annotations) {
          const page = pages[Math.max(0, ann.page - 1)];
          if (!page) continue;
          const pageH = page.getHeight();
          const pdfX = ann.x / scale;
          const pdfYTop = ann.y / scale;

          if (ann.type === "text" && ann.text) {
            const fSize = ann.fontSize / scale;
            page.drawText(ann.text, {
              x: pdfX,
              y: pageH - pdfYTop - fSize,
              size: fSize,
              font: ann.isBold ? helveticaBold : helvetica,
              color: parseHex(ann.color),
            });
          } else if (ann.type === "image") {
            const w = ann.width / scale;
            const h = ann.height / scale;
            try {
              const imgBytes = await fetch(ann.src).then((r) => r.arrayBuffer());
              const embedded = ann.src.includes("image/png")
                ? await pdfDoc.embedPng(imgBytes)
                : await pdfDoc.embedJpg(imgBytes);
              page.drawImage(embedded, {
                x: pdfX,
                y: pageH - pdfYTop - h,
                width: w,
                height: h,
              });
            } catch {
              // ignore unsupported image format
            }
          } else if (ann.type === "highlight") {
            const w = ann.width / scale;
            const h = ann.height / scale;
            page.drawRectangle({
              x: pdfX,
              y: pageH - pdfYTop - h,
              width: w,
              height: h,
              color: parseHex(ann.color),
              opacity: 0.35,
            });
          } else if (ann.type === "rectangle") {
            const w = ann.width / scale;
            const h = ann.height / scale;
            page.drawRectangle({
              x: pdfX,
              y: pageH - pdfYTop - h,
              width: w,
              height: h,
              borderColor: parseHex(ann.color),
              borderWidth: 2,
            });
          } else if (ann.type === "circle") {
            const w = ann.width / scale;
            const h = ann.height / scale;
            page.drawEllipse({
              x: pdfX + w / 2,
              y: pageH - pdfYTop - h / 2,
              xScale: w / 2,
              yScale: h / 2,
              borderColor: parseHex(ann.color),
              borderWidth: 2,
            });
          }
        }

        const outBytes = await pdfDoc.save();
        resultBlob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      }

      const exportFileName = activeFile.name.replace(/\.pdf$/i, "") + "_edited.pdf";
      httpService.downloadBlob(resultBlob, exportFileName);

      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 4000);
    } catch (err: any) {
      console.error("PDF export failed:", err);
      setErrorMessage(
        err.message ||
          "Failed to export edited PDF. Please try again."
      );
    } finally {
      setIsExporting(false);
    }
  };

  const resetEditor = () => {
    setActiveFile(null);
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
  };

  const handleLoadSamplePdf = async () => {
    try {
      const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      const page = doc.addPage([595, 842]);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const regular = await doc.embedFont(StandardFonts.Helvetica);

      page.drawText("ApniPDF Sample Agreement", {
        x: 56,
        y: 760,
        size: 24,
        font: bold,
        color: rgb(0.43, 0.24, 0.18),
      });
      page.drawText("Invoice #INV-2026-041   |   Date: December 31, 2026", {
        x: 56,
        y: 724,
        size: 12,
        font: regular,
        color: rgb(0.35, 0.38, 0.42),
      });
      page.drawText("Client Name: Acme Technologies Pvt. Ltd.", {
        x: 56,
        y: 680,
        size: 14,
        font: bold,
        color: rgb(0.12, 0.16, 0.22),
      });
      page.drawText("Click any text line with Edit Text to modify it directly in place.", {
        x: 56,
        y: 648,
        size: 12,
        font: regular,
        color: rgb(0.2, 0.24, 0.3),
      });
      page.drawText("Total Amount Due: $1,250.00", {
        x: 56,
        y: 604,
        size: 15,
        font: bold,
        color: rgb(0.18, 0.5, 0.09),
      });

      const bytes = await doc.save();
      const sampleFile = new File([new Uint8Array(bytes)], "Sample_Document.pdf", {
        type: "application/pdf",
      });
      await handleFilesSelected([sampleFile]);
    } catch (err) {
      console.error("Failed to create sample PDF:", err);
      setErrorMessage("Could not generate sample PDF. Please upload a PDF file directly.");
    }
  };

  const isEditorActive = Boolean(activeFile);
  const currentAnnotations = annotations.filter((a) => a.page === currentPage);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <JsonLd schema={EDIT_PDF_JSON_LD} />

      {/* Hidden file input for Image / Stamp tool */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-gray-100 py-3">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <nav className="flex items-center gap-2 text-xs text-gray-500">
            <Link href="/" className="hover:text-[#6e3c2e] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/pdf-tools" className="hover:text-[#6e3c2e] transition-colors">
              PDF Tools
            </Link>
            <span>/</span>
            <span className="text-[#6e3c2e] font-bold">Edit PDF</span>
          </nav>
        </div>
      </div>

      {/* PAGE HERO HEADER */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#fbf5f3] text-[#6e3c2e] border border-[#eddcd8] mb-4 shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#2e8016]" />
          <span>Online PDF Editor &amp; Annotator</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#2b2d33] tracking-tight leading-tight">
          Edit <span className="text-[#6e3c2e] underline decoration-[#2e8016]/40 underline-offset-4">PDF</span> Online
        </h1>
        <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Add text with custom font styles, insert images or stamps, highlight passages, and draw shapes directly onto your PDF.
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
            <span>Instant Export</span>
          </div>
        </div>
      </section>

      {/* UPLOAD / DROPZONE SECTION */}
      {!isEditorActive && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mb-12 max-w-5xl">
          <FileDropzone
            colorScheme="pdf"
            buttonText="CHOOSE PDF FILE"
            dropText="or drop PDF file here to begin editing"
            accept=".pdf,application/pdf"
            multiple={false}
            onFilesSelected={handleFilesSelected}
          />
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={handleLoadSamplePdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#eddcd8] text-xs font-bold text-[#6e3c2e] hover:bg-[#fbf5f3] shadow-2xs transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-[#2e8016]" />
              <span>No PDF handy? Try with a Sample PDF</span>
            </button>
          </div>
        </section>
      )}

      {/* INTERACTIVE IN-BROWSER PDF EDITOR STUDIO */}
      {isEditorActive && (
        <section className="container mx-auto px-2 sm:px-6 lg:px-8 mb-16 max-w-5xl">
          {/* Top Editor Toolbar (sticky under Navbar for effortless mobile control access) */}
          <div className="sticky top-16 z-20 bg-white/95 backdrop-blur-xs rounded-t-2xl border border-gray-200 border-b-0 shadow-sm p-2.5 sm:p-4 max-w-full overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Document metadata info */}
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center font-bold text-xs">
                  PDF
                </div>
                <div>
                  <h3 className="text-xs font-bold text-gray-900 truncate max-w-[180px] sm:max-w-xs">
                    {activeFile ? activeFile.name : "Blank Document"}
                  </h3>
                  <p className="text-[10px] text-gray-500 font-medium">
                    {activeFile
                      ? `${(activeFile.size / (1024 * 1024)).toFixed(2)} MB • ${totalPages} Page${totalPages > 1 ? "s" : ""}`
                      : "Interactive Mode"}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 border-r border-gray-200 pr-2">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={history.length === 0}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 transition-colors cursor-pointer"
                    title="Undo (Ctrl+Z)"
                  >
                    <Undo className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={redoStack.length === 0}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 transition-colors cursor-pointer"
                    title="Redo (Ctrl+Y)"
                  >
                    <Redo className="w-3.5 h-3.5" />
                  </button>
                </div>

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
                  onClick={() => {
                    if (annotations.length > 0) {
                      commitAnnotations([]);
                      setSelectedId(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                  title="Clear all annotations"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
                  <span className="hidden sm:inline">Clear All</span>
                </button>

                <button
                  type="button"
                  onClick={handleExport}
                  disabled={isExporting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#2e8016] hover:bg-[#256812] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isExporting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Exporting...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Editing Tools Bar */}
            <div className="mt-3 pt-2.5 border-t border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              {/* Tool Selector Buttons (single smooth horizontal swipe bar on mobile, wrapped on desktop) */}
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-1 bg-gray-100 p-1 rounded-xl max-w-full overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setActiveTool("select")}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeTool === "select"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Select & copy PDF text or move items"
                >
                  <MousePointer className="w-3.5 h-3.5" />
                  <span>Select</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("edit-text")}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeTool === "edit-text"
                      ? "bg-white text-blue-600 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Click any existing PDF text to edit it inline"
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>Edit Text</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("text")}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeTool === "text"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Add new text"
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>Add Text</span>
                </button>

                {/* Add Image / Stamp Button */}
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-gray-700 hover:text-gray-900 hover:bg-white transition-colors cursor-pointer"
                  title="Upload and insert Image or Stamp"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#2e8016]" />
                  <span>Image</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("highlight")}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeTool === "highlight"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Highlight content"
                >
                  <Highlighter className="w-3.5 h-3.5" />
                  <span>Highlight</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("rectangle")}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeTool === "rectangle"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Draw rectangle box"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Box</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("circle")}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeTool === "circle"
                      ? "bg-white text-[#6e3c2e] shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Draw circle"
                >
                  <Circle className="w-3.5 h-3.5" />
                  <span>Circle</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTool("eraser")}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeTool === "eraser"
                      ? "bg-white text-red-600 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  title="Eraser tool"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Erase</span>
                </button>
              </div>

              {/* Font Styling & Palette Controls */}
              <div className="flex flex-wrap items-center gap-3">
                {/* Text Formatting Controls */}
                {(activeTool === "text" ||
                  annotations.find((a) => a.id === selectedId)?.type === "text") && (
                  <div className="flex items-center gap-1.5 border-r border-gray-200 pr-3">
                    {/* Font Family */}
                    <select
                      value={fontFamily}
                      onChange={(e) => {
                        setFontFamily(e.target.value);
                        updateSelectedStyle({ fontFamily: e.target.value });
                      }}
                      className="bg-gray-100 border border-gray-200 rounded px-2 py-1 text-xs font-semibold text-gray-800 focus:outline-none"
                    >
                      {FONT_FAMILIES.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.name}
                        </option>
                      ))}
                    </select>

                    {/* Font Size */}
                    <select
                      value={fontSize}
                      onChange={(e) => {
                        const sz = Number(e.target.value);
                        setFontSize(sz);
                        updateSelectedStyle({ fontSize: sz });
                      }}
                      className="bg-gray-100 border border-gray-200 rounded px-1.5 py-1 text-xs font-semibold text-gray-800 focus:outline-none"
                    >
                      <option value={12}>12 px</option>
                      <option value={14}>14 px</option>
                      <option value={16}>16 px</option>
                      <option value={18}>18 px</option>
                      <option value={22}>22 px</option>
                      <option value={28}>28 px</option>
                      <option value={36}>36 px</option>
                    </select>

                    {/* Bold Toggle */}
                    <button
                      type="button"
                      onClick={() => {
                        const next = !isBold;
                        setIsBold(next);
                        updateSelectedStyle({ isBold: next });
                      }}
                      className={`p-1 rounded cursor-pointer transition-colors ${
                        isBold ? "bg-[#6e3c2e] text-white" : "text-gray-600 hover:bg-gray-100"
                      }`}
                      title="Bold"
                    >
                      <Bold className="w-3.5 h-3.5" />
                    </button>

                    {/* Italic Toggle */}
                    <button
                      type="button"
                      onClick={() => {
                        const next = !isItalic;
                        setIsItalic(next);
                        updateSelectedStyle({ isItalic: next });
                      }}
                      className={`p-1 rounded cursor-pointer transition-colors ${
                        isItalic ? "bg-[#6e3c2e] text-white" : "text-gray-600 hover:bg-gray-100"
                      }`}
                      title="Italic"
                    >
                      <Italic className="w-3.5 h-3.5" />
                    </button>

                    {/* Underline Toggle */}
                    <button
                      type="button"
                      onClick={() => {
                        const next = !isUnderline;
                        setIsUnderline(next);
                        updateSelectedStyle({ isUnderline: next });
                      }}
                      className={`p-1 rounded cursor-pointer transition-colors ${
                        isUnderline ? "bg-[#6e3c2e] text-white" : "text-gray-600 hover:bg-gray-100"
                      }`}
                      title="Underline"
                    >
                      <Underline className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Color Palette */}
                <div className="flex items-center gap-1.5 border-r border-gray-200 pr-3">
                  <span className="text-[11px] font-bold text-gray-500 hidden sm:inline">Color:</span>
                  {PALETTE_COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => {
                        setActiveColor(c.value);
                        updateSelectedStyle({ color: c.value });
                      }}
                      title={c.name}
                      style={{ backgroundColor: c.value }}
                      className={`w-5 h-5 rounded-full transition-transform cursor-pointer border ${
                        activeColor === c.value
                          ? "ring-2 ring-offset-1 ring-[#6e3c2e] scale-110 border-white"
                          : "border-gray-200 hover:scale-105"
                      }`}
                    />
                  ))}
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center gap-1 text-gray-600">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(40, z - 10))}
                    className="p-1.5 hover:bg-gray-100 rounded text-gray-600 cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono font-bold text-gray-700 min-w-[42px] text-center">
                    {zoomLevel}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
                    className="p-1.5 hover:bg-gray-100 rounded text-gray-600 cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
            {/* Floating Inline PDF Line Edit Bar (comfortable 16px mobile typing without auto-zoom) */}
            {editingBlockId && (
              <div className="mt-2.5 pt-2.5 border-t border-blue-100 flex items-center gap-2 bg-blue-50/70 -mx-2.5 sm:-mx-4 px-2.5 sm:px-4 py-2">
                <span className="text-[11px] font-bold text-blue-700 shrink-0">Edit Line:</span>
                <input
                  type="text"
                  value={
                    textEdits[editingBlockId]?.newText ??
                    pdfTextBlocks.find((b) => b.id === editingBlockId)?.str ??
                    ""
                  }
                  onChange={(e) => {
                    const blk = pdfTextBlocks.find((b) => b.id === editingBlockId);
                    if (!blk) return;
                    const val = e.target.value;
                    setTextEdits((prev) => ({
                      ...prev,
                      [blk.id]: {
                        ...(prev[blk.id] || {
                          id: blk.id,
                          page: blk.page,
                          pdfX: blk.pdfX,
                          pdfY: blk.pdfY,
                          pdfW: blk.pdfW,
                          pdfH: blk.pdfH,
                          pdfFontSize: blk.pdfFontSize,
                          originalText: blk.str,
                          color: activeColor,
                          px: blk.px,
                          py: blk.py,
                          pw: blk.pw,
                          ph: blk.ph,
                          pFontSize: blk.pFontSize,
                        }),
                        newText: val,
                      },
                    }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === "Escape") {
                      setEditingBlockId(null);
                    }
                  }}
                  className="flex-1 min-w-0 bg-white border border-blue-300 rounded-lg px-2.5 py-1.5 text-base sm:text-xs font-medium text-gray-900 outline-none focus:ring-2 focus:ring-blue-500/30"
                  placeholder="Edit selected PDF line..."
                />
                <button
                  type="button"
                  onClick={() => setEditingBlockId(null)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </div>

          {/* Interactive Document Workspace Canvas */}
          <div className="bg-gray-200/90 rounded-b-2xl border border-gray-200 border-t-0 p-2 sm:p-8 flex flex-col items-stretch min-h-[480px] sm:min-h-[640px] overflow-x-auto">
            <div
              style={{
                width: `${Math.round(pageSize.width * (zoomLevel / 100))}px`,
                height: `${Math.round(pageSize.height * (zoomLevel / 100))}px`,
              }}
              className="relative shrink-0 mx-auto"
            >
              <div
                ref={canvasRef}
                onPointerDown={handleCanvasPointerDown}
                onClick={handleCanvasClick}
                style={{
                  width: `${pageSize.width}px`,
                  height: `${pageSize.height}px`,
                  transform: `scale(${zoomLevel / 100})`,
                  transformOrigin: "top left",
                }}
                className={`relative bg-white shadow-2xl rounded-sm overflow-hidden ${
                  activeTool === "select"
                    ? "cursor-text select-text"
                    : activeTool === "edit-text"
                    ? "cursor-pointer select-none"
                    : activeTool === "eraser"
                    ? "cursor-pointer select-none"
                    : activeTool === "text"
                    ? "cursor-text select-none"
                    : "cursor-crosshair select-none touch-none"
                }`}
              >
                {/* Crisp PDF.js Canvas Renderer (with iframe fallback if needed) */}
                {activeFile && !pdfRenderFailed ? (
                  <>
                    <canvas
                      ref={pdfCanvasRef}
                      className="w-full h-full block pointer-events-none select-none"
                    />
                    <div
                      ref={pdfTextLayerRef}
                      style={
                        {
                          "--total-scale-factor": pageCssScale,
                          "--scale-round-x": "1px",
                          "--scale-round-y": "1px",
                        } as React.CSSProperties
                      }
                      className={`pdf-text-layer z-[5] ${
                        activeTool === "select" ? "pointer-events-auto select-text" : "pointer-events-none select-none"
                      }`}
                    />

                    {/* EditMyPDF-style Inline Existing PDF Text Blocks */}
                    <div
                      className={`absolute inset-0 z-[8] ${
                        activeTool === "edit-text" ? "pointer-events-auto" : "pointer-events-none"
                      }`}
                    >
                      {pdfTextBlocks.map((blk) => {
                        const existingEdit = textEdits[blk.id];
                        const isEditingThis = editingBlockId === blk.id;
                        const isModified = Boolean(existingEdit && existingEdit.newText !== blk.str);

                        if (!isEditingThis && !isModified && activeTool !== "edit-text") {
                          return null;
                        }

                        return (
                          <div
                            key={blk.id}
                            onPointerDown={(e) => {
                              if (activeTool !== "edit-text" && !isModified) return;
                              e.stopPropagation();
                              setEditingBlockId(blk.id);
                              if (!existingEdit) {
                                setTextEdits((prev) => ({
                                  ...prev,
                                  [blk.id]: {
                                    id: blk.id,
                                    page: blk.page,
                                    pdfX: blk.pdfX,
                                    pdfY: blk.pdfY,
                                    pdfW: blk.pdfW,
                                    pdfH: blk.pdfH,
                                    pdfFontSize: blk.pdfFontSize,
                                    originalText: blk.str,
                                    newText: blk.str,
                                    color: activeColor,
                                    px: blk.px,
                                    py: blk.py,
                                    pw: blk.pw,
                                    ph: blk.ph,
                                    pFontSize: blk.pFontSize,
                                  },
                                }));
                              }
                            }}
                            style={{
                              position: "absolute",
                              left: `${blk.px}px`,
                              top: `${blk.py}px`,
                              minWidth: `${Math.max(20, blk.pw)}px`,
                              height: `${Math.max(14, blk.ph)}px`,
                            }}
                            className={`pointer-events-auto rounded-2xs ${
                              isEditingThis
                                ? "bg-white ring-2 ring-blue-500 z-20 px-0.5"
                                : isModified
                                ? "bg-white border border-blue-400 z-[9] px-0.5 cursor-pointer"
                                : "border border-dashed border-blue-300/60 bg-blue-50/15 hover:border-blue-500 hover:bg-blue-500/10 cursor-text"
                            }`}
                            title={activeTool === "edit-text" ? "Click to edit this PDF text" : undefined}
                          >
                            {isEditingThis ? (
                              <input
                                type="text"
                                autoFocus={typeof window !== "undefined" && window.innerWidth >= 640}
                                value={existingEdit?.newText ?? blk.str}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setTextEdits((prev) => ({
                                    ...prev,
                                    [blk.id]: {
                                      ...(prev[blk.id] || {
                                        id: blk.id,
                                        page: blk.page,
                                        pdfX: blk.pdfX,
                                        pdfY: blk.pdfY,
                                        pdfW: blk.pdfW,
                                        pdfH: blk.pdfH,
                                        pdfFontSize: blk.pdfFontSize,
                                        originalText: blk.str,
                                        color: activeColor,
                                        px: blk.px,
                                        py: blk.py,
                                        pw: blk.pw,
                                        ph: blk.ph,
                                        pFontSize: blk.pFontSize,
                                      }),
                                      newText: val,
                                    },
                                  }));
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === "Escape") {
                                    setEditingBlockId(null);
                                  }
                                }}
                                style={{
                                  fontSize: `${blk.pFontSize}px`,
                                  lineHeight: 1.1,
                                  color: existingEdit?.color || activeColor,
                                  width: `${Math.max(blk.str.length + 2, (existingEdit?.newText ?? blk.str).length + 2)}ch`,
                                }}
                                className="bg-transparent border-none outline-none font-sans p-0 m-0"
                              />
                            ) : isModified ? (
                              <span
                                style={{
                                  fontSize: `${blk.pFontSize}px`,
                                  lineHeight: 1.1,
                                  color: existingEdit?.color || "#1f2937",
                                }}
                                className="font-sans whitespace-pre block"
                              >
                                {existingEdit.newText}
                              </span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                    {isRenderingPage && (
                      <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-white/90 border border-gray-200 shadow-xs text-[10px] font-bold text-gray-600 flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 border-2 border-[#6e3c2e] border-t-transparent rounded-full animate-spin" />
                        <span>Rendering...</span>
                      </div>
                    )}
                  </>
                ) : pdfUrl ? (
                  <iframe
                    key={`${pdfUrl}-p-${currentPage}`}
                    src={`${pdfUrl}#toolbar=0&navpanes=0&page=${currentPage}`}
                    className={`w-full h-full border-0 rounded ${
                      activeTool === "select" ? "pointer-events-auto" : "pointer-events-none select-none"
                    }`}
                    title="Document Preview"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-400 select-none">
                    <FileText className="w-16 h-16 text-gray-300 mb-3" />
                    <p className="text-sm font-bold text-gray-600">Clean Editor Canvas</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Click or drag anywhere on this page to insert text, stamps, or shapes
                    </p>
                  </div>
                )}

                {/* Live Drag-to-Draw Shape / Highlight Preview (direct DOM updates -> 120fps) */}
                <div
                  ref={drawPreviewRef}
                  style={{ display: "none", position: "absolute" }}
                  className="pointer-events-none z-20"
                />

                {/* Dynamic Interactive Annotations Overlay Layer */}
                <div className="absolute inset-0 z-10 pointer-events-none">
                  {currentAnnotations.map((ann) => {
                    const isSelected = selectedId === ann.id;
                    const eraserHover =
                      activeTool === "eraser"
                        ? "hover:ring-2 hover:ring-red-500 cursor-pointer"
                        : "cursor-move";

                    if (ann.type === "text") {
                      return (
                        <div
                          key={ann.id}
                          data-ann-box={ann.id}
                          onPointerDown={(e) => {
                            if ((e.target as HTMLElement).tagName === "INPUT" && activeTool !== "select") {
                              e.stopPropagation();
                              setSelectedId(ann.id);
                              return;
                            }
                            startAnnotationDrag(e, ann, "move");
                          }}
                          style={{
                            position: "absolute",
                            left: `${ann.x}px`,
                            top: `${ann.y}px`,
                          }}
                          className={`pointer-events-auto touch-none group flex items-center gap-1 rounded px-1.5 py-0.5 bg-white/80 border ${
                            isSelected
                              ? "border-[#6e3c2e] ring-2 ring-[#6e3c2e]/25 shadow-sm"
                              : "border-transparent hover:border-dashed hover:border-gray-400"
                          } ${eraserHover}`}
                        >
                          <span
                            onPointerDown={(e) => startAnnotationDrag(e, ann, "move")}
                            className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-700 text-[10px] select-none pr-0.5"
                            title="Drag to move"
                          >
                            ⋮⋮
                          </span>
                          <input
                            type="text"
                            autoFocus={focusTextId === ann.id}
                            onFocus={(e) => {
                              setSelectedId(ann.id);
                              if (focusTextId === ann.id) {
                                e.currentTarget.select();
                                setFocusTextId(null);
                              }
                            }}
                            value={ann.text}
                            onChange={(e) => handleTextChange(ann.id, e.target.value)}
                            className="bg-transparent border-none outline-none"
                            style={{
                              color: ann.color,
                              fontSize: `${ann.fontSize}px`,
                              fontFamily: ann.fontFamily,
                              fontWeight: ann.isBold ? "bold" : "normal",
                              fontStyle: ann.isItalic ? "italic" : "normal",
                              textDecoration: ann.isUnderline ? "underline" : "none",
                              width: `${Math.max(8, ann.text.length + 2)}ch`,
                            }}
                          />
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => removeAnnotation(ann.id, e)}
                            className={`text-red-500 hover:text-red-700 text-xs px-1 transition-opacity ${
                              isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                            }`}
                            title="Delete text"
                          >
                            ✕
                          </button>
                        </div>
                      );
                    }

                    if (ann.type === "image") {
                      return (
                        <div
                          key={ann.id}
                          data-ann-box={ann.id}
                          onPointerDown={(e) => startAnnotationDrag(e, ann, "move")}
                          style={{
                            position: "absolute",
                            left: `${ann.x}px`,
                            top: `${ann.y}px`,
                            width: `${ann.width}px`,
                            height: `${ann.height}px`,
                          }}
                          className={`pointer-events-auto touch-none group rounded p-0.5 border ${
                            isSelected
                              ? "border-blue-500 ring-2 ring-blue-500/20"
                              : "border-transparent hover:border-dashed hover:border-blue-400"
                          } ${eraserHover}`}
                        >
                          <img
                            src={ann.src}
                            alt="Stamp Annotation"
                            className="w-full h-full object-contain pointer-events-none select-none"
                          />
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => removeAnnotation(ann.id, e)}
                            className={`absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow-xs transition-opacity ${
                              isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                            }`}
                            title="Delete stamp"
                          >
                            ✕
                          </button>
                          {isSelected && (
                            <div
                              onPointerDown={(e) => startAnnotationDrag(e, ann, "resize")}
                              className="absolute -bottom-2 -right-2 w-6 h-6 sm:w-4 sm:h-4 bg-blue-600 border-2 border-white rounded-full sm:rounded-xs cursor-se-resize shadow-md touch-none"
                              title="Drag to resize"
                            />
                          )}
                        </div>
                      );
                    }

                    if (ann.type === "highlight") {
                      return (
                        <div
                          key={ann.id}
                          data-ann-box={ann.id}
                          onPointerDown={(e) => startAnnotationDrag(e, ann, "move")}
                          style={{
                            position: "absolute",
                            left: `${ann.x}px`,
                            top: `${ann.y}px`,
                            width: `${ann.width}px`,
                            height: `${ann.height}px`,
                            backgroundColor: ann.color,
                          }}
                          className={`pointer-events-auto touch-none group opacity-45 hover:opacity-70 rounded ${
                            isSelected ? "ring-2 ring-[#6e3c2e]" : ""
                          } ${eraserHover}`}
                        >
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => removeAnnotation(ann.id, e)}
                            className={`absolute -top-3 -right-2 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center transition-opacity ${
                              isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                            }`}
                            title="Delete highlight"
                          >
                            ✕
                          </button>
                          {isSelected && (
                            <div
                              onPointerDown={(e) => startAnnotationDrag(e, ann, "resize")}
                              className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-[#6e3c2e] border border-white rounded-xs cursor-se-resize"
                              title="Drag to resize"
                            />
                          )}
                        </div>
                      );
                    }

                    if (ann.type === "rectangle" || ann.type === "circle") {
                      return (
                        <div
                          key={ann.id}
                          data-ann-box={ann.id}
                          onPointerDown={(e) => startAnnotationDrag(e, ann, "move")}
                          style={{
                            position: "absolute",
                            left: `${ann.x}px`,
                            top: `${ann.y}px`,
                            width: `${ann.width}px`,
                            height: `${ann.height}px`,
                            borderColor: ann.color,
                          }}
                          className={`pointer-events-auto touch-none group border-2 flex items-start justify-end p-1 ${
                            ann.type === "circle" ? "rounded-full" : "rounded-sm"
                          } ${isSelected ? "ring-2 ring-[#6e3c2e]/30" : ""} ${eraserHover}`}
                        >
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => removeAnnotation(ann.id, e)}
                            className={`text-red-500 hover:text-red-700 text-xs transition-opacity ${
                              isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                            }`}
                            title="Delete shape"
                          >
                            ✕
                          </button>
                          {isSelected && (
                            <div
                              onPointerDown={(e) => startAnnotationDrag(e, ann, "resize")}
                              className="absolute -bottom-2 -right-2 w-6 h-6 sm:w-4 sm:h-4 bg-[#6e3c2e] border-2 border-white rounded-full sm:rounded-xs cursor-se-resize shadow-md touch-none"
                              title="Drag to resize"
                            />
                          )}
                        </div>
                      );
                    }

                    return null;
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Page Navigation Controls (sticky on mobile for 1-thumb paging) */}
            <div className="sticky bottom-3 z-20 self-center mt-4 flex items-center gap-3 bg-white/95 backdrop-blur-xs px-5 py-2 rounded-full shadow-lg border border-gray-200/80 text-xs font-bold text-gray-700">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1 rounded-full hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1 rounded-full hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ERROR TOAST NOTIFICATION */}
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

      {/* SUCCESS TOAST NOTIFICATION */}
      {showSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2e8016] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5" />
          <div>
            <p className="text-xs font-bold">PDF Successfully Exported!</p>
            <p className="text-[11px] text-white/90">Your edited document has been downloaded.</p>
          </div>
        </div>
      )}

      {/* HOW TO EDIT PDF IN 3 EASY STEPS */}
      <section className="bg-white border-t border-gray-200 py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33] tracking-tight">
              How to Edit PDF Online in 3 Simple Steps
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              No software installations or account sign-ups needed. Everything happens instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#6e3c2e] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                1
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Upload Your PDF</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Choose a PDF file from your device, Google Drive, Dropbox, or drag and drop it into the dropzone.
              </p>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#2e8016] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                2
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Add Text &amp; Annotations</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Add text with custom font styles, insert images or stamps, highlight passages, and draw shapes.
              </p>
            </div>

            <div className="bg-gray-50/70 rounded-2xl p-6 border border-gray-100 text-center relative hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-[#6e3c2e] text-white font-extrabold text-sm flex items-center justify-center mx-auto mb-4">
                3
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">Download Edited PDF</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Click &ldquo;Download PDF&rdquo; to instantly export and save your newly edited document with crisp original quality.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE APNIPDFS EDIT PDF */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33] tracking-tight">
              Powerful PDF Editing Features
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Designed for professionals, students, and businesses who value speed, privacy, and precision.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center mb-4">
                <Type className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Full Typography Control</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Customize font size, font family (Arial, Times, Courier, Georgia), bold, italic, underline, and color.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#2e8016]/10 text-[#2e8016] flex items-center justify-center mb-4">
                <ImageIcon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Add Images &amp; Stamps</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Insert company logos, personal signatures, approved/confidential stamps, or any image file directly onto pages.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Square className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Draw Shapes &amp; Boxes</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Add rectangular boxes, circles, and borders to emphasize key points, formulas, or sections.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <Highlighter className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Highlighter Tool</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Mark important passages and legal clauses using translucent yellow, green, or custom highlight overlays.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#6e3c2e]/10 text-[#6e3c2e] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">100% Privacy Guarantee</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Documents are handled with zero persistent server storage under our Zero-Storage policy.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-[#2e8016]/10 text-[#2e8016] flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1.5">Lossless Resolution</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                All original fonts, vector diagrams, and high-res imagery remain crystal clear upon export.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EDIT PDF FREQUENTLY ASKED QUESTIONS */}
      <section className="py-16 bg-white border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fbf5f3] text-[#6e3c2e] text-xs font-bold uppercase tracking-wider mb-3">
              <HelpCircle className="w-3.5 h-3.5" />
              FAQ
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#2b2d33]">
              Frequently Asked Questions About Editing PDFs
            </h2>
          </div>

          <Accordion allowMultiple={false} defaultValue={["faq-1"]}>
            <AccordionItem value="faq-1">
              <AccordionTrigger>How do I edit a PDF file online for free?</AccordionTrigger>
              <AccordionContent>
                Upload your PDF using the &ldquo;CHOOSE PDF FILE&rdquo; dropzone above. Once the document loads in the editor, select the Text, Image, Highlight, or Shape tool from the top toolbar to modify your document. When finished, click &ldquo;Download PDF&rdquo; to save your edited file.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-2">
              <AccordionTrigger>Can I add custom fonts, bold, and colors?</AccordionTrigger>
              <AccordionContent>
                Yes! When the Text tool is active, you can choose font family (Arial, Times New Roman, Courier, Georgia, Inter), toggle Bold, Italic, or Underline, change font size, and pick any color from the palette.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-3">
              <AccordionTrigger>Can I insert my logo or digital signature?</AccordionTrigger>
              <AccordionContent>
                Yes. Click &ldquo;Add Image&rdquo; to upload any JPG or PNG image, signature stamp, or logo, and place it anywhere on your PDF.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="faq-4">
              <AccordionTrigger>Is my document confidential and safe?</AccordionTrigger>
              <AccordionContent>
                Yes, completely. ApniPDFs uses 256-bit SSL encryption. We follow a strict zero-retention architecture: your documents are never permanently stored, viewed, or shared with anyone.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* RELATED PDF TOOLS */}
      <section className="py-16 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Explore Other PDF Tools</h2>
              <p className="text-xs text-gray-500 mt-1">Boost your productivity with our complete PDF toolkit.</p>
            </div>
            <Link
              href="/pdf-tools"
              className="text-xs font-bold text-[#6e3c2e] hover:underline flex items-center gap-1"
            >
              <span>View All 26+ PDF Tools</span>
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
