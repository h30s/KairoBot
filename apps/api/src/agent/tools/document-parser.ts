import { tool } from "ai";
import { z } from "zod";

export const parseDocument = tool({
  description:
    "Extract and view text, slides, sheets, tables, and styling context from documents (PDF, DOCX, DOC, PPTX, PPT, XLSX, XLS, CSV, TXT, MD, JSON). Accepts a public URL or local Daytona sandbox file path.",
  inputSchema: z.object({
    source: z
      .string()
      .min(1)
      .describe("HTTP URL or sandbox file path of the document to parse"),
    fileName: z
      .string()
      .optional()
      .describe("Optional original file name including extension (e.g. 'quarterly-report.pdf') to assist with format detection"),
    maxPagesOrSheets: z
      .number()
      .int()
      .min(1)
      .max(50)
      .default(20)
      .describe("Max pages or sheets to extract details from (default 20)"),
  }),
  execute: async ({ source, fileName, maxPagesOrSheets }) => {
    try {
      let buffer: Buffer;
      let effectiveName = fileName || "";

      if (source.startsWith("http://") || source.startsWith("https://")) {
        const urlObj = new URL(source);
        if (!effectiveName) {
          const pathParts = urlObj.pathname.split("/");
          effectiveName = decodeURIComponent(pathParts[pathParts.length - 1] || "");
        }
        const resp = await fetch(source);
        if (!resp.ok) {
          return { error: `Failed to download document from URL: HTTP ${resp.status} ${resp.statusText}` };
        }
        const ab = await resp.arrayBuffer();
        buffer = Buffer.from(ab);
      } else {
        const { readFileSync } = await import("node:fs");
        buffer = readFileSync(source);
        if (!effectiveName) {
          effectiveName = source.split("/").pop() || "";
        }
      }

      const lowerName = effectiveName.toLowerCase();
      const ext = lowerName.includes(".") ? lowerName.split(".").pop()! : "";

      if (ext === "pdf" || (!ext && buffer.subarray(0, 4).toString() === "%PDF")) {
        const pdfModule: any = await import("pdf-parse/lib/pdf-parse.js" as any);
        const pdfParse = pdfModule.default || pdfModule;
        const data = await pdfParse(buffer, {
          max: maxPagesOrSheets,
        });

        return {
          success: true,
          type: "pdf",
          fileName: effectiveName,
          numPages: data.numpages,
          info: data.info,
          metadata: data.metadata,
          text: data.text.slice(0, 100000),
          length: data.text.length,
          truncated: data.text.length > 100000,
        };
      }

      if (ext === "docx" || ext === "doc") {
        const mammoth = (await import("mammoth")).default;
        const [htmlResult, textResult] = await Promise.all([
          mammoth.convertToHtml({ buffer }).catch(() => ({ value: "", messages: [] })),
          mammoth.extractRawText({ buffer }).catch(() => ({ value: "", messages: [] })),
        ]);

        return {
          success: true,
          type: "docx",
          fileName: effectiveName,
          html: htmlResult.value.slice(0, 50000),
          text: textResult.value.slice(0, 100000),
          stylingSummary: htmlResult.value.includes("<table")
            ? "Contains data tables"
            : htmlResult.value.includes("<h1") || htmlResult.value.includes("<h2")
              ? "Contains headings and formatted sections"
              : "Plain formatted document",
          warnings: htmlResult.messages.map((m: any) => m.message),
        };
      }

      if (ext === "pptx" || ext === "ppt") {
        const JSZip = (await import("jszip")).default;
        const zip = await JSZip.loadAsync(buffer);
        const slideFiles: string[] = [];

        zip.forEach((relativePath) => {
          if (relativePath.startsWith("ppt/slides/slide") && relativePath.endsWith(".xml")) {
            slideFiles.push(relativePath);
          }
        });

        slideFiles.sort((a, b) => {
          const numA = parseInt(a.match(/slide(\d+)\.xml/)?.[1] || "0", 10);
          const numB = parseInt(b.match(/slide(\d+)\.xml/)?.[1] || "0", 10);
          return numA - numB;
        });

