import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve, sep } from "node:path";
import type { StorageError } from "@supabase/storage-js";
import type {
  StorageDeleteResult,
  StorageDownloadResult,
  StorageFileResult,
  StorageListResult,
  StoragePublicUrlResult,
  StorageUrlOptions,
  UploadStorageFileOptions,
} from "./types.js";

export function getLocalStorageRoot(): string {
  return resolve(
    process.env.LOCAL_STORAGE_DIR || join(homedir(), ".kairobot", "storage"),
  );
}

export function getLocalScreenshotsDir(): string {
  return resolve(
    process.env.LOCAL_SCREENSHOTS_DIR ||
      join(homedir(), ".kairobot", "screenshots"),
  );
}

function safeLocalPath(bucket: string, objectPath: string): string {
  const safeBucket = bucket.replace(/[^a-zA-Z0-9._-]/g, "_");
  const root = resolve(getLocalStorageRoot(), safeBucket);
  const full = resolve(root, objectPath.replace(/^\/+/, ""));
  if (full !== root && !full.startsWith(root + sep)) {
    throw new Error("Invalid storage path");
  }
  return full;
}

function getApiBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.BETTER_AUTH_URL ||
    `http://localhost:${process.env.PORT ?? "3001"}`
  ).replace(/\/$/, "");
}

async function toBuffer(
  fileBody: UploadStorageFileOptions["fileBody"],
): Promise<Buffer> {
  if (Buffer.isBuffer(fileBody)) return fileBody;
  if (typeof fileBody === "string") return Buffer.from(fileBody, "utf-8");
  if (fileBody instanceof ArrayBuffer) return Buffer.from(fileBody);
  if (ArrayBuffer.isView(fileBody)) {
    return Buffer.from(fileBody.buffer, fileBody.byteOffset, fileBody.byteLength);
  }
  if (fileBody instanceof Blob) {
    return Buffer.from(await fileBody.arrayBuffer());
  }
  if (fileBody instanceof URLSearchParams) {
    return Buffer.from(fileBody.toString(), "utf-8");
  }
  return Buffer.from(String(fileBody), "utf-8");
}

function toStorageError(err: unknown): StorageError {
  const message = err instanceof Error ? err.message : String(err);
  return { name: "StorageError", message } as StorageError;
}

export async function uploadLocalObject(
  bucket: string,
  path: string,
  fileBody: UploadStorageFileOptions["fileBody"],
): Promise<StorageFileResult> {
  try {
    const fullPath = safeLocalPath(bucket, path);
    await mkdir(dirname(fullPath), { recursive: true });
    await writeFile(fullPath, await toBuffer(fileBody));
    return { data: { path, fullPath: `${bucket}/${path}` }, error: null };
  } catch (err) {
    return { data: null, error: toStorageError(err) };
  }
}

