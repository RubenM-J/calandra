import { SupabaseSignedUploadInfo } from "../../types/conversation";
import apiClient from "../config/apiClient";
import { ApiError } from "../config/apiError";
export async function getSignedUploadUrl(
  salonId: string,
  conversationId: string,
  fileName: string
): Promise<SupabaseSignedUploadInfo> {
  try {
    const { data } = await apiClient.get<SupabaseSignedUploadInfo>(
      `/storage/chat/upload-url?salonId=${salonId}&conversationId=${conversationId}&fileName=${fileName}`
    );
    return data;
  } catch (error) {
    throw new ApiError("Failed to get signed upload URL", 500);
  }
}

export async function getSignedDownloadUrl(
  bucket: string,
  key: string,
  expiresSeconds: number
): Promise<string> {
  try {
    const response = await apiClient.get<any>(
      `/storage/download-url?bucket=${bucket}&key=${key}&expiresSeconds=${expiresSeconds}`
    );
    
    // Handle different possible response structures
    if (typeof response === 'string') {
      return response;
    }
    
    if (response.data) {
      if (typeof response.data === 'string') {
        return response.data;
      }
      // Check if data has a url property
      if (response.data.url) {
        return response.data.url;
      }
      // Check if data has a signedUrl property
      if (response.data.signedUrl) {
        return response.data.signedUrl;
      }
    }
    
    throw new ApiError("Unexpected response format from download URL endpoint", 500);
  } catch (error) {
    throw new ApiError("Failed to get signed download URL", 500);
  }
}
