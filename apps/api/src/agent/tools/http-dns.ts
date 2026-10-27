import { tool } from "ai";
import { z } from "zod";

export const fetchWebPage = tool({
  description:
    "Fetch and extract readable text content from any public URL. Useful for reading web articles, API documentation, raw data, or documentation pages.",
  inputSchema: z.object({
    url: z.string().url().describe("The full public HTTP or HTTPS URL to read"),
    maxLength: z
      .number()
      .int()
      .min(500)
      .max(20000)
      .default(5000)
      .describe(
        "Maximum characters of clean text to return (defaults to 5000)",
      ),
  }),
  execute: async ({ url, maxLength }) => {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/json,text/plain",
        },
      });

      if (!response.ok) {
        return {
          error: `Failed to fetch URL: HTTP ${response.status} ${response.statusText}`,
        };
      }

      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const json = await response.json();
        const stringified = JSON.stringify(json, null, 2);
        return {
          url,
          contentType: "json",
          content: stringified.slice(0, maxLength),
        };
      }

      const raw = await response.text();
      const clean = raw
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
        .replace(
          /<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi,
          "",
        )
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/\s+/g, " ")
        .trim();

      return {
        url,
        contentType,
        length: clean.length,
        content: clean.slice(0, maxLength),
      };
    } catch (err) {
      return {
        url,
        error: err instanceof Error ? err.message : "Failed to fetch webpage",
      };
    }
  },
});

export const httpRequest = tool({
  description:
    "Make an HTTP API request (GET, POST, PUT, PATCH, DELETE) to any external REST API or webhook. Useful for sending webhooks, querying public APIs, or interacting with custom backends.",
  inputSchema: z.object({
    url: z.string().url().describe("The target HTTP or HTTPS URL"),
    method: z
      .enum(["GET", "POST", "PUT", "PATCH", "DELETE"])
      .default("GET")
      .describe("HTTP method to use"),
    headers: z
      .record(z.string(), z.string())
      .optional()
      .describe(
        "Optional HTTP headers to include (e.g. Authorization, Content-Type)",
      ),
    body: z
      .string()
      .optional()
      .describe(
        "Optional stringified request body (e.g. JSON string) for POST/PUT/PATCH",
      ),
  }),
  execute: async ({ url, method, headers, body }) => {
    try {
      const response = await fetch(url, {
        method,
        headers: headers ?? {},
        body: ["POST", "PUT", "PATCH"].includes(method) ? body : undefined,
      });

