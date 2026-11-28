import httpService from "./httpService";
import { ENDPOINTS } from "./endpoints";

export interface ChatConvertPayload {
  file: File;
  title?: string;
  myName?: string;
  outputFilename?: string;
  startDate?: string;
  endDate?: string;
}

export interface ChatConvertResultData {
  html_url?: string | null;
  html_content?: string;
  total_messages: number;
  filtered_messages: number;
  media_files?: number;
  download_filename: string;
}

export interface ChatConvertResponse {
  status: "success" | "error";
  data?: ChatConvertResultData;
  error?: string;
}

export const chatService = {
  /**
   * Convert exported WhatsApp/chat archive (.zip or .txt) into an interactive transcript / PDF
   */
  async convert(payload: ChatConvertPayload): Promise<ChatConvertResponse> {
    const formData = new FormData();
    formData.append("zip_file", payload.file);
    if (payload.title) formData.append("title", payload.title);
    if (payload.myName) formData.append("my_name", payload.myName);
    if (payload.outputFilename) formData.append("output_filename", payload.outputFilename);
    if (payload.startDate) formData.append("start_date", payload.startDate);
    if (payload.endDate) formData.append("end_date", payload.endDate);

    return httpService.postFormData<ChatConvertResponse>(ENDPOINTS.WA.UPLOAD, formData);
  },
};

export default chatService;

