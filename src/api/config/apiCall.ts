import apiClient from "./apiClient";
import { ApiError } from "./apiError";

export interface ApiResponse<T = any> {
  data: T;
  success: boolean;
  error?: string;
}

export async function apiCall<T>(
  method: "get" | "post" | "put" | "delete" | "patch",
  url: string,
  data?: any,
  options?: any
): Promise<ApiResponse<T>> {
  try {
    const response = await apiClient[method](
      url,
      method === "get" ? { params: data, ...options } : data,
      options
    );
    return { data: response.data, success: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        data: null as unknown as T,
        success: false,
        error: error.message,
      };
    }

    return {
      data: null as unknown as T,
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export const api = {
  get: <T>(url: string, params?: any, options?: any) =>
    apiCall<T>("get", url, params, options),
  post: <T>(url: string, data?: any, options?: any) =>
    apiCall<T>("post", url, data, options),
  put: <T>(url: string, data?: any, options?: any) =>
    apiCall<T>("put", url, data, options),
  delete: <T>(url: string, data?: any, options?: any) =>
    apiCall<T>("delete", url, data, options),
  patch: <T>(url: string, data?: any, options?: any) =>
    apiCall<T>("patch", url, data, options),
};
