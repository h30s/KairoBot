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

export async function getStorageObject(
  bucket: string,
  path: string,
): Promise<StorageDownloadResult> {
  if (!isSupabaseStorageConfigured()) {
    return getLocalObject(bucket, path);
  }

  const supabase = getSupabaseStorageClient();
  const { data, error } = await supabase.storage.from(bucket).download(path);
  return { data, error };
}

export function getStoragePublicUrl(
  bucket: string,
  path: string,
  options?: StorageUrlOptions,
): StoragePublicUrlResult {
  if (!isSupabaseStorageConfigured()) {
    return getLocalPublicUrl(bucket, path, options);
  }

  const supabase = getSupabaseStorageClient();
  const { data } = supabase.storage.from(bucket).getPublicUrl(path, options);
  return { data };
}

export async function getStorageSignedUrl(
  bucket: string,
  path: string,
  expiresIn = 3600,
  options?: StorageUrlOptions,
): Promise<StorageSignedUrlResult> {
  if (!isSupabaseStorageConfigured()) {
    const { data } = getLocalPublicUrl(bucket, path, options);
    return { data: { signedUrl: data.publicUrl }, error: null };
  }

  const supabase = getSupabaseStorageClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn, options);
  return { data, error };
}

export async function deleteStorageObjects(
  bucket: string,
  paths: string[],
): Promise<StorageDeleteResult> {
  if (!isSupabaseStorageConfigured()) {
    return deleteLocalObjects(bucket, paths);
  }

  const supabase = getSupabaseStorageClient();
  const { data, error } = await supabase.storage.from(bucket).remove(paths);
  return { data, error };
}

export async function deleteStorageObject(
  bucket: string,
  path: string,
): Promise<StorageDeleteResult> {
  return deleteStorageObjects(bucket, [path]);
}

export async function listStorageObjects(
  bucket: string,
  path?: string,
  options?: SearchOptions,
): Promise<StorageListResult> {
  if (!isSupabaseStorageConfigured()) {
    return listLocalObjects(bucket, path);
  }

  const supabase = getSupabaseStorageClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .list(path || "", options);
  return { data, error };
}
