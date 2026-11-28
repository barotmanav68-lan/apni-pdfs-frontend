import httpService from "./httpService";
import { ENDPOINTS } from "./endpoints";

export interface PdfInfoResponse {
  pages: number;
  metadata: Record<string, string>;
}

export interface PdfAnnotateOptions {
  annotation_text: string;
  page?: number;
  x?: number;
  y?: number;
}

export interface PdfEditTextItem {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  newText: string;
  color?: string;
  size?: number;
}

export const pdfService = {
  /**
   * Merge multiple PDF files into one combined PDF
   */
  async merge(files: File[]): Promise<Blob> {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    return httpService.postBlob(ENDPOINTS.PDF.MERGE, formData);
  },

  /**
   * Split a PDF into individual pages (ZIP) or extract specific pages (PDF/ZIP)
   */
  async split(file: File, pages?: string, outputType?: "pdf" | "zip"): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    if (pages) {
      formData.append("pages", pages);
    }
    if (outputType) {
      formData.append("output_type", outputType);
    }
    return httpService.postBlob(ENDPOINTS.PDF.SPLIT, formData);
  },

  /**
   * Inspect PDF page count and embedded metadata
   */
  async getInfo(file: File): Promise<PdfInfoResponse> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postFormData<PdfInfoResponse>(ENDPOINTS.PDF.INFO, formData);
  },

  /**
   * Add text stamp/annotation to a PDF
   */
  async annotate(file: File, options: PdfAnnotateOptions): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("annotation_text", options.annotation_text);
    if (options.page !== undefined) formData.append("page", String(options.page));
    if (options.x !== undefined) formData.append("x", String(options.x));
    if (options.y !== undefined) formData.append("y", String(options.y));
    return httpService.postBlob(ENDPOINTS.PDF.ANNOTATE, formData);
  },

  /**
   * Replace text coordinates inside a PDF
   */
  async editText(file: File, edits: PdfEditTextItem[]): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("edits", JSON.stringify(edits));
    return httpService.postBlob(ENDPOINTS.PDF.EDIT_TEXT, formData);
  },

  /**
   * Convert PDF document to DOCX Word document
   */
  async convertToDocx(file: File): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postBlob(ENDPOINTS.PDF.CONVERT_DOCX, formData);
  },

  /**
   * Convert PDF to HTML text view
   */
  async convertToHtml(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postFormData<string>(ENDPOINTS.PDF.CONVERT_HTML, formData);
  },

  /**
   * Convert HTML string or snippet to PDF
   */
  async htmlToPdf(htmlContent: string): Promise<Blob> {
    const formData = new FormData();
    formData.append("html", htmlContent);
    return httpService.postBlob(ENDPOINTS.PDF.HTML_TO_PDF, formData);
  },

  /**
   * Convert image list to unified PDF
   */
  async fromImages(files: File[]): Promise<Blob> {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    return httpService.postBlob(ENDPOINTS.PDF.FROM_IMAGES, formData);
  },
};

export default pdfService;

