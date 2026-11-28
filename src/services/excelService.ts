import httpService from "./httpService";
import { ENDPOINTS } from "./endpoints";

export interface ExcelToJsonResponse {
  filename: string;
  sheets: Record<string, any[][]>;
}

export const excelService = {
  /**
   * Merge multiple Excel spreadsheets into one unified workbook
   */
  async merge(files: File[]): Promise<Blob> {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    return httpService.postBlob(ENDPOINTS.EXCEL.MERGE, formData);
  },

  /**
   * Split Excel sheets into individual workbook files inside a ZIP
   */
  async split(file: File): Promise<Blob> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postBlob(ENDPOINTS.EXCEL.SPLIT, formData);
  },

  /**
   * Convert spreadsheet into JSON matrix format
   */
  async toJson(file: File): Promise<ExcelToJsonResponse> {
    const formData = new FormData();
    formData.append("file", file);
    return httpService.postFormData<ExcelToJsonResponse>(ENDPOINTS.EXCEL.TO_JSON, formData);
  },

  /**
   * Generate an Excel document from JSON matrix
   */
  async fromJson(data: any[][], sheetName = "Sheet1"): Promise<Blob> {
    return httpService.postBlob(ENDPOINTS.EXCEL.FROM_JSON, {
      data,
      sheet_name: sheetName,
    });
  },
};

export default excelService;

