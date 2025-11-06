import { SupabaseSignedUploadInfo } from "../../types/conversation";
import { getSupabaseClient } from "./client";

/**
 * Uploads a file to Supabase Storage using the Supabase client and a signed upload token.
 */
export async function uploadFileWithSignedUrl(
  uploadInfo: SupabaseSignedUploadInfo,
  file: File
): Promise<void> {
  if (!uploadInfo.bucket) {
    throw new Error("Missing bucket for Supabase upload");
  }

  if (!uploadInfo.key) {
    throw new Error("Missing object key for Supabase upload");
  }

  if (!uploadInfo.token) {
    throw new Error("Missing signed upload token");
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.storage
    .from(uploadInfo.bucket)
    .uploadToSignedUrl(uploadInfo.key, uploadInfo.token, file, {
      contentType: file.type || undefined,
    });

  if (error) {
    throw new Error(`Failed to upload file to Supabase: ${error.message}`);
  }
}
