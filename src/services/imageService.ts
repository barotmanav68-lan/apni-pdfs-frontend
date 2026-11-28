import httpService from "./httpService";
import { ENDPOINTS } from "./endpoints";

export interface ImageToPdfOptions {
  pageSize?: "fit" | "a4" | "letter";
  orientation?: "auto" | "portrait" | "landscape";
  margin?: "none" | "small" | "large";
  fit?: "contain" | "cover";
}

export const imageService = {
  /**
   * Combine multiple images horizontally or vertically
   */
  async merge(
    files: File[],
    direction: "horizontal" | "vertical" = "horizontal"
  ): Promise<Blob> {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    formData.append("direction", direction);
    return httpService.postBlob(ENDPOINTS.IMAGE.MERGE, formData);
  },

  /**
   * Split image into parts/slices
   */
  async split(file: File, parts = 2): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("parts", String(parts));
    return httpService.postBlob(ENDPOINTS.IMAGE.SPLIT, formData);
  },

  /**
   * Compress an image file to reduce file size
   */
  async compress(file: File, quality = 75): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("quality", String(quality));
    return httpService.postBlob(ENDPOINTS.IMAGE.COMPRESS, formData);
  },

  /**
   * Edit image (e.g. grayscale conversion)
   */
  async edit(file: File, options?: { greyscale?: boolean }): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    if (options?.greyscale) formData.append("greyscale", "true");
    return httpService.postBlob(ENDPOINTS.IMAGE.EDIT, formData);
  },

  /**
   * Convert multiple images into a clean single PDF
   */
  async toPdf(files: File[], options?: ImageToPdfOptions): Promise<Blob> {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    if (options?.pageSize) formData.append("page_size", options.pageSize);
    if (options?.orientation) formData.append("orientation", options.orientation);
    if (options?.margin) formData.append("margin", options.margin);
    if (options?.fit) formData.append("fit", options.fit);
    return httpService.postBlob(ENDPOINTS.IMAGE.TO_PDF, formData);
  },

  /**
   * Convert JPG/JPEG image to lossless PNG
   */
  async jpgToPng(file: File): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postBlob(ENDPOINTS.IMAGE.JPG_TO_PNG, formData);
  },

  /**
   * Convert PNG image to JPEG (transparency composited onto white)
   */
  async pngToJpg(file: File, quality = 92): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("quality", String(quality));
    return httpService.postBlob(ENDPOINTS.IMAGE.PNG_TO_JPG, formData);
  },

  /**
   * Convert JPG, PNG or any raster image to WebP
   */
  async toWebp(file: File, quality = 85, lossless = false): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("quality", String(quality));
    formData.append("lossless", lossless ? "true" : "false");
    return httpService.postBlob(ENDPOINTS.IMAGE.TO_WEBP, formData);
  },

  /**
   * Convert WebP image to JPEG
   */
  async webpToJpg(file: File, quality = 92): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("quality", String(quality));
    return httpService.postBlob(ENDPOINTS.IMAGE.WEBP_TO_JPG, formData);
  },
};

export default imageService;

