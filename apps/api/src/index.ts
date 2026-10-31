import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, resolve, sep } from "node:path";
import {
  app,
  getMimeTypeForExtension,
  registerDirectRunCanceller,
  registerDirectRunExecutor,
} from "@kairobot/api-contract";
import { getLocalScreenshotsDir, getLocalStorageRoot } from "@kairobot/db";
import { abortActiveRun, executeAgentRun } from "./agent/execute.js";
import { initLocalScheduler } from "./agent/execution/local-scheduler.js";
import { initNaturalScheduleParser } from "./agent/execution/natural-schedule-parser.js";

const LEGACY_SCREENSHOT_DIR = join(tmpdir(), "kairobot-screenshots");
const SCREENSHOT_FILE_RE = /^[0-9a-f-]{36}\.(jpg|jpeg|png)$/i;

app.get("/screenshots/:file", async (c) => {
  const file = c.req.param("file");
  if (!file || !SCREENSHOT_FILE_RE.test(file)) {
    return c.json({ error: "Invalid screenshot filename" }, 400);
  }
  const durableDir = getLocalScreenshotsDir();
  let data: Buffer | null = null;
  try {
    data = await readFile(join(durableDir, file));
  } catch {
    try {
      data = await readFile(join(LEGACY_SCREENSHOT_DIR, file));
    } catch {
      return c.json({ error: "Screenshot not found" }, 404);
    }
  }
  const contentType = file.endsWith(".png") ? "image/png" : "image/jpeg";
  const isDownload = c.req.query("download") === "1";
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": isDownload
        ? `attachment; filename="kairobot-screenshot-${file}"`
        : `inline; filename="${file}"`,
      "Cache-Control": "public, max-age=86400",
    },
  });
});

app.get("/storage/:bucket/*", async (c) => {
  const rawBucket = c.req.param("bucket");
  const safeBucket = rawBucket.replace(/[^a-zA-Z0-9._-]/g, "_");
  const wildcard = c.req.path.replace(/^\/api\/storage\/[^/]+\//, "");
  let decodedRel = "";
  try {
    decodedRel = wildcard
      .split("/")
      .map((seg) => decodeURIComponent(seg))
      .join("/");
  } catch {
    return c.json({ error: "Invalid storage path encoding" }, 400);
  }
  if (
    !decodedRel ||
    decodedRel.includes("\0") ||
    decodedRel.split("/").some((seg) => seg === "..")
  ) {
    return c.json({ error: "Invalid storage path" }, 400);
  }

  const bucketRoot = resolve(getLocalStorageRoot(), safeBucket);
  const fullPath = resolve(bucketRoot, decodedRel);
  if (!decodedRel || (fullPath !== bucketRoot && !fullPath.startsWith(bucketRoot + sep))) {
    return c.json({ error: "Invalid storage path" }, 400);
  }

  try {
    const data = await readFile(fullPath);
    const filename = basename(fullPath).replace(/"/g, "");
    const ext = filename.includes(".")
      ? filename.split(".").pop()!.toLowerCase()
      : "";
    const contentType = getMimeTypeForExtension(ext);
    const isDownload = c.req.query("download") === "1";
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": isDownload
          ? `attachment; filename="${filename}"`
          : `inline; filename="${filename}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return c.json({ error: "File not found" }, 404);
  }
});

initNaturalScheduleParser();

initLocalScheduler();

registerDirectRunExecutor(async (runId: string) => {
  return await executeAgentRun(runId);
});

registerDirectRunCanceller((runId: string, reason?: string) => {
  abortActiveRun(runId, reason);
});

const port = parseInt(process.env.PORT ?? "3001", 10);

console.log(`API server starting on port ${port}`);

export default app;
