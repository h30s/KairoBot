import type { FileOptions, StorageError } from "@supabase/storage-js";

export interface StorageTransformOptions {
  width?: number;
  height?: number;
  resize?: "cover" | "contain" | "fill";
  quality?: number;
  format?: "origin";
}

export interface StorageUrlOptions {
  download?: string | boolean;
  transform?: StorageTransformOptions;
}

export interface UploadStorageFileOptions extends FileOptions {
  bucket: string;
  path: string;
  fileBody:
    | ArrayBuffer
    | ArrayBufferView
    | Blob
    | Buffer
    | File
    | FormData
    | NodeJS.ReadableStream
    | ReadableStream<Uint8Array>
    | URLSearchParams
    | string;
}

export interface StorageFileResult {
  data: { id?: string; path: string; fullPath?: string } | null;
  error: StorageError | null;
}

export interface StorageSignedUrlResult {
  data: { signedUrl: string } | null;
  error: StorageError | null;
}

export interface StoragePublicUrlResult {
  data: { publicUrl: string };
}

export interface StorageDownloadResult {
  data: Blob | null;
  error: StorageError | null;
}

export interface StorageDeleteResult {
  data: { name: string }[] | null;
  error: StorageError | null;
}

export interface StorageListResult {
  data:
    | {
        name: string;
        id: string | null;
        updated_at: string | null;
        created_at: string | null;
        last_accessed_at: string | null;
        metadata: Record<string, unknown> | null;
      }[]
    | null;
  error: StorageError | null;
}
