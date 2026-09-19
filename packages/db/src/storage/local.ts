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

export async function getLocalObject(
  bucket: string,
  path: string,
): Promise<StorageDownloadResult> {
  try {
    const buf = await readFile(safeLocalPath(bucket, path));
    return { data: new Blob([new Uint8Array(buf)]), error: null };
  } catch (err) {
    return { data: null, error: toStorageError(err) };
  }
}

export function getLocalPublicUrl(
  bucket: string,
  path: string,
  options?: StorageUrlOptions,
): StoragePublicUrlResult {
  const encodedPath = path
    .replace(/^\/+/, "")
    .split("/")
    .map(encodeURIComponent)
    .join("/");
  const dl = options?.download ? "?download=1" : "";
  return {
    data: {
      publicUrl: `${getApiBaseUrl()}/api/storage/${encodeURIComponent(bucket)}/${encodedPath}${dl}`,
    },
  };
}

export async function deleteLocalObjects(
  bucket: string,
  paths: string[],
): Promise<StorageDeleteResult> {
  try {
    const removed: { name: string }[] = [];
    for (const p of paths) {
      await rm(safeLocalPath(bucket, p), { force: true });
      removed.push({ name: p });
    }
    return { data: removed, error: null };
  } catch (err) {
    return { data: null, error: toStorageError(err) };
  }
}

export async function listLocalObjects(
  bucket: string,
  path?: string,
): Promise<StorageListResult> {
  try {
    const dir = safeLocalPath(bucket, path || "");
    const entries = await readdir(dir, { withFileTypes: true });
    const items = await Promise.all(
      entries.map(async (entry) => {
        const info = await stat(join(dir, entry.name)).catch(() => null);
        return {
          name: entry.name,
          id: entry.name,
          updated_at: info?.mtime.toISOString() ?? null,
          created_at: info?.birthtime.toISOString() ?? null,
          last_accessed_at: info?.atime.toISOString() ?? null,
          metadata: info ? { size: info.size } : null,
        };
      }),
    );
    return { data: items, error: null };
  } catch (err) {
    return { data: null, error: toStorageError(err) };
  }
}
