export interface SearchResult {
  title: string;
  snippet: string;
  link: string;
}

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
];

function getRandomUserAgent(): string {
  return (
    USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)] ??
    USER_AGENTS[0]!
  );
}

function browserHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    "User-Agent": getRandomUserAgent(),
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
    ...extra,
  };
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, "").trim();
}

export async function searchDuckDuckGoHtml(
  query: string,
  maxResults: number,
): Promise<SearchResult[]> {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  const response = await fetch(url, { headers: browserHeaders() });
  if (!response.ok) return [];

  const html = await response.text();
  const results: SearchResult[] = [];
  const resultBlocks = html.split(/class="[^"]*result__body[^"]*"/);

  for (
    let i = 1;
    i < resultBlocks.length && results.length < maxResults;
    i++
  ) {
    const block = resultBlocks[i];
    if (!block) continue;

    const titleMatch = block.match(
      /class="result__snippet[^"]*"[^>]*>([\s\S]*?)<\/a>/,
    );
    const snippetMatch = block.match(
      /class="result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|td)>/,
    );
    const linkMatch = block.match(/href="([^"]*uddg=([^"&]*)[^"]*)"/);

    const rawUrl = linkMatch?.[2] ? decodeURIComponent(linkMatch[2]) : "";
    const cleanTitle = stripHtml(
      block.match(/class="result__a"[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? "",
    );
    const cleanSnippet = stripHtml(snippetMatch?.[1] ?? titleMatch?.[1] ?? "");

    if (cleanTitle && rawUrl) {
      results.push({ title: cleanTitle, snippet: cleanSnippet, link: rawUrl });
    }
  }
  return results;
}

export async function searchDuckDuckGoLite(
  query: string,
  maxResults: number,
): Promise<SearchResult[]> {
  const response = await fetch("https://lite.duckduckgo.com/lite/", {
    method: "POST",
    headers: browserHeaders({
      "Content-Type": "application/x-www-form-urlencoded",
    }),
    body: `q=${encodeURIComponent(query)}`,
  });
  if (!response.ok) return [];

