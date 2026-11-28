import httpService from "./httpService";
import { ENDPOINTS } from "./endpoints";

export const wordService = {
  /**
   * Merge multiple Word documents (.docx) into one comprehensive file
   */
  async merge(files: File[]): Promise<Blob> {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    return httpService.postBlob(ENDPOINTS.WORD.MERGE, formData);
  },

  /**
   * Split Word document into parts/sections, returned as a ZIP archive
   */
  async split(file: File): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postBlob(ENDPOINTS.WORD.SPLIT, formData);
  },

  /**
   * Convert Word document to HTML preview format and extracted text
   */
  async convertToHtml(file: File): Promise<{ html: string; text?: string; filename?: string; paragraph_count?: number }> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postFormData<{ html: string; text?: string; filename?: string; paragraph_count?: number }>(
      ENDPOINTS.WORD.CONVERT_HTML,
      formData
    );
  },

  /**
   * Convert HTML/text or document into DOCX
   */
  async convertToDocx(payload: { html?: string; file?: File } | File): Promise<Blob> {
    if (payload instanceof File) {
      const formData = new FormData();
      formData.append("file", payload);
      return httpService.postBlob(ENDPOINTS.WORD.CONVERT_DOCX, formData);
    }
    if (payload.file) {
      const formData = new FormData();
      formData.append("file", payload.file);
      if (payload.html) formData.append("html", payload.html);
      return httpService.postBlob(ENDPOINTS.WORD.CONVERT_DOCX, formData);
    }
    return httpService.postBlob(ENDPOINTS.WORD.CONVERT_DOCX, { html: payload.html || "" });
  },

  /**
   * Convert Word document (.docx or .doc) to PDF
   */
  async convertToPdf(file: File): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postBlob(ENDPOINTS.WORD.CONVERT_PDF, formData);
  },
};

export default wordService;

