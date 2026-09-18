import type { SearchOptions } from "@supabase/storage-js";
import {
  deleteLocalObjects,
  getLocalObject,
  getLocalPublicUrl,
  getLocalScreenshotsDir,
  getLocalStorageRoot,
  listLocalObjects,
  uploadLocalObject,
} from "./local.js";
import {
  getSupabaseStorageClient,
  isSupabaseStorageConfigured,
} from "./supabase.js";
import type {
  StorageDeleteResult,
  StorageDownloadResult,
  StorageFileResult,
  StorageListResult,
  StoragePublicUrlResult,
  StorageSignedUrlResult,
  StorageUrlOptions,
  UploadStorageFileOptions,
} from "./types.js";

export {
  getLocalScreenshotsDir,
  getLocalStorageRoot,
  getSupabaseStorageClient,
  isSupabaseStorageConfigured,
};
export type {
  StorageDeleteResult,
  StorageDownloadResult,
  StorageFileResult,
  StorageListResult,
  StoragePublicUrlResult,
  StorageSignedUrlResult,
  StorageTransformOptions,
  StorageUrlOptions,
  UploadStorageFileOptions,
} from "./types.js";

export async function uploadStorageObject(
  options: UploadStorageFileOptions,
): Promise<StorageFileResult> {
  const { bucket, path, fileBody, ...uploadOptions } = options;

  if (!isSupabaseStorageConfigured()) {
    return uploadLocalObject(bucket, path, fileBody);
  }

  const supabase = getSupabaseStorageClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, fileBody, {
      upsert: false,
      ...uploadOptions,
    });
  return { data, error };
}

export async function updateStorageObject(
  options: UploadStorageFileOptions,
): Promise<StorageFileResult> {
  const { bucket, path, fileBody, ...uploadOptions } = options;

  if (!isSupabaseStorageConfigured()) {
    return uploadLocalObject(bucket, path, fileBody);
  }

  const supabase = getSupabaseStorageClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .update(path, fileBody, {
      upsert: true,
      ...uploadOptions,
    });
  return { data, error };
}

