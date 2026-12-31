/**
 * Core HTTP Service
 * Provides unified request execution, error normalization, and file downloading.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "";

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

class HttpService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  /**
   * Resolve relative or full URL with query parameters
   */
  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const isAbsolute = path.startsWith("http://") || path.startsWith("https://");
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const rawTarget = isAbsolute ? path : `${this.baseUrl}${cleanPath}`;
    const fallbackOrigin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const url = rawTarget.startsWith("http://") || rawTarget.startsWith("https://")
      ? new URL(rawTarget)
      : new URL(rawTarget, fallbackOrigin);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    return url.toString();
  }

  /**
   * Process errors from backend responses
   */
  private async handleError(response: Response): Promise<never> {
    let message = `Request failed with status ${response.status} (${response.statusText})`;
    try {
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const errorJson = await response.json();
        message = errorJson.error || errorJson.message || errorJson.detail || message;
      } else {
        const text = await response.text();
        if (text && text.length < 300) {
          message = text;
        }
      }
    } catch {
      // Fallback to initial message
    }
    throw new Error(message);
  }

  /**
   * Execute fetch request
   */
  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { params, headers, ...restOptions } = options;
    const url = this.buildUrl(endpoint, params);

    const mergedHeaders: Record<string, string> = {
      ...(headers as Record<string, string>),
    };

    const res = await fetch(url, {
      ...restOptions,
      headers: mergedHeaders,
    });

    if (!res.ok) {
      await this.handleError(res);
    }

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return (await res.json()) as T;
    }
    return (await res.text()) as unknown as T;
  }

  /**
   * Send GET request
   */
  async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "GET",
    });
  }

  /**
   * Send POST request with JSON payload
   */
  async post<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers as Record<string, string>),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  /**
   * Send POST request with FormData (for multi-part file uploads)
   */
  async postFormData<T>(endpoint: string, formData: FormData, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: formData,
    });
  }

  /**
   * Send POST request and receive binary Blob (PDF, XLSX, ZIP, Image, etc.)
   */
  async postBlob(
    endpoint: string,
    body: FormData | unknown,
    options?: RequestOptions
  ): Promise<Blob> {
    const { params, headers, ...restOptions } = options || {};
    const url = this.buildUrl(endpoint, params);

    const isFormData = body instanceof FormData;
    const mergedHeaders: Record<string, string> = {
      ...(!isFormData && body ? { "Content-Type": "application/json" } : {}),
      ...(headers as Record<string, string>),
    };

    const res = await fetch(url, {
      ...restOptions,
      method: "POST",
      headers: mergedHeaders,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      await this.handleError(res);
    }

    return res.blob();
  }

  /**
   * Send GET request and receive binary Blob
   */
  async getBlob(endpoint: string, options?: RequestOptions): Promise<Blob> {
    const { params, headers, ...restOptions } = options || {};
    const url = this.buildUrl(endpoint, params);

    const res = await fetch(url, {
      ...restOptions,
      method: "GET",
      headers: headers as HeadersInit,
    });

    if (!res.ok) {
      await this.handleError(res);
    }

    return res.blob();
  }

  /**
   * Download a binary Blob to user machine with given filename
   */
  downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Keep object URL alive longer so mobile browsers/download managers finish reading it
    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }
}

export const httpService = new HttpService();
export default httpService;

