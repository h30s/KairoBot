import { tool } from "ai";
import { z } from "zod";
import {
  type SearchResult,
  searchBrave,
  searchDuckDuckGoHtml,
  searchDuckDuckGoLite,
  searchWikipedia,
} from "./web-search-providers.js";

const SEARCH_PROVIDERS: Array<{
  name: string;
  search: (query: string, maxResults: number) => Promise<SearchResult[]>;
}> = [
  { name: "DuckDuckGo", search: searchDuckDuckGoHtml },
  { name: "DuckDuckGo Lite", search: searchDuckDuckGoLite },
  { name: "Brave Search", search: searchBrave },
  { name: "Wikipedia", search: searchWikipedia },
];

export const webSearch = tool({
  description:
    "Search the public web for real-time information, current events, technical documentation, or facts. Automatically tries multiple search engines if rate limited or unavailable. Returns search result snippets and source URLs.",
  inputSchema: z.object({
    query: z
      .string()
      .min(1)
      .describe("The search keywords or query to look up on the web"),
    maxResults: z
      .number()
      .int()
      .min(1)
      .max(10)
      .default(5)
      .describe("Maximum number of search results to return (default 5)"),
  }),
  execute: async ({ query, maxResults }) => {
    try {
      let results: SearchResult[] = [];
      let usedProvider = "DuckDuckGo";

      for (const provider of SEARCH_PROVIDERS) {
        try {
          usedProvider = provider.name;
          results = await provider.search(query, maxResults);
          if (results.length > 0) break;
        } catch {}
      }

      return {
        query,
        count: results.length,
        provider: usedProvider,
        results:
          results.length > 0
            ? results
            : [
                {
                  title: `Query: ${query}`,
                  snippet:
                    "No direct search snippets found across search providers.",
                  link: "",
                },
              ],
      };
    } catch (err) {
      return {
        query,
        error: err instanceof Error ? err.message : "Search failed",
      };
    }
  },
});
