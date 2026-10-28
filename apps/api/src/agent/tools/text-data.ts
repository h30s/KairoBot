import { tool } from "ai";
import { z } from "zod";

export const jsonParser = tool({
  description:
    "Parse, validate, query, or extract specific paths from raw JSON text data without execution errors.",
  inputSchema: z.object({
    jsonString: z.string().describe("The raw JSON text string to parse"),
    path: z
      .string()
      .optional()
      .describe(
        "Optional dot-notation property path to extract from the parsed object (e.g. 'data.user.email' or 'items[0]')",
      ),
  }),
  execute: async ({ jsonString, path }) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!path) {
        return { success: true, result: parsed };
      }

      const parts = path
        .replace(/\[(\w+)\]/g, ".$1")
        .replace(/^\./, "")
        .split(".");
      let current: any = parsed;
      for (const part of parts) {
        if (current === null || current === undefined) {
          return { success: true, path, result: null };
        }
        current = current[part];
      }

      return { success: true, path, result: current };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Invalid JSON",
      };
    }
  },
});

export const textAnalyzer = tool({
  description:
    "Analyze text metrics: word count, character count, sentence count, line count, language characteristics, and extract keywords or frequency maps.",
  inputSchema: z.object({
    text: z.string().describe("The text string to analyze"),
  }),
  execute: async ({ text }) => {
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text.split(/\r\n|\r|\n/).length;
    const sentences =
      (text.match(/[^.!?]+[.!?]+(\s|$)/g) || []).length ||
      (text.trim() ? 1 : 0);

    const wordList = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
    const stopWords = new Set([
      "the",
      "and",
      "for",
      "that",
      "this",
      "with",
      "from",
      "are",
      "was",
    ]);
    const frequency: Record<string, number> = {};
    for (const w of wordList) {
      if (!stopWords.has(w)) {
        frequency[w] = (frequency[w] || 0) + 1;
      }
    }

    const topKeywords = Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }));

    return {
      characters: chars,
      words,
      sentences,
      lines,
      averageWordLength: words > 0 ? Number((chars / words).toFixed(1)) : 0,
      topKeywords,
    };
  },
});

