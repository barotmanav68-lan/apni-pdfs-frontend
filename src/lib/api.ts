/**
 * Backward compatibility wrapper - Re-exports everything from modular services
 */

export * from "@/services";

import {
  httpService,
  pdfService,
  excelService,
  imageService,
  wordService,
} from "@/services";

// Helper alias exports
export const downloadBlob = httpService.downloadBlob.bind(httpService);
export const mergePdf = pdfService.merge.bind(pdfService);
export const splitPdf = pdfService.split.bind(pdfService);
export const getPdfInfo = pdfService.getInfo.bind(pdfService);
export const annotatePdf = pdfService.annotate.bind(pdfService);
export const editTextPdf = pdfService.editText.bind(pdfService);
export const pdfToDocx = pdfService.convertToDocx.bind(pdfService);
export const pdfToHtml = pdfService.convertToHtml.bind(pdfService);
export const htmlToPdf = pdfService.htmlToPdf.bind(pdfService);

export const mergeExcel = excelService.merge.bind(excelService);
export const splitExcel = excelService.split.bind(excelService);
export const excelToJson = excelService.toJson.bind(excelService);
export const excelFromJson = excelService.fromJson.bind(excelService);

export const mergeImages = imageService.merge.bind(imageService);
export const splitImage = imageService.split.bind(imageService);
export const compressImage = imageService.compress.bind(imageService);
export const imageToPdf = imageService.toPdf.bind(imageService);

export const mergeWord = wordService.merge.bind(wordService);
export const splitWord = wordService.split.bind(wordService);
export const wordToPdf = wordService.convertToPdf.bind(wordService);
