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

  const html = await response.text();
  const results: SearchResult[] = [];
  const linkRegex =
    /<a\s+[^>]*href=["']([^"']+)["'][^>]*class=["']result-link["'][^>]*>([\s\S]*?)<\/a>/gi;
  const snippetRegex =
    /<td\s+class=["']result-snippet["'][^>]*>([\s\S]*?)<\/td>/gi;

  const links = [...html.matchAll(linkRegex)];
  const snippets = [...html.matchAll(snippetRegex)];

  for (let i = 0; i < links.length && results.length < maxResults; i++) {
    const linkMatch = links[i];
    if (!linkMatch) continue;
    let url = linkMatch[1] ?? "";
    if (url.includes("uddg=")) {
      const match = url.match(/uddg=([^&]+)/);
      if (match?.[1]) url = decodeURIComponent(match[1]);
    }
    const title = stripHtml(linkMatch[2] ?? "");
    const snippet = stripHtml(snippets[i]?.[1] ?? "");
    if (title && url) {
      results.push({ title, snippet, link: url });
    }
  }
  return results;
}

export async function searchBrave(
  query: string,
  maxResults: number,
): Promise<SearchResult[]> {
  const response = await fetch(
    `https://search.brave.com/search?q=${encodeURIComponent(query)}`,
    { headers: browserHeaders() },
  );
  if (!response.ok) return [];

  const html = await response.text();
  const results: SearchResult[] = [];
  const titleMatches = [
    ...html.matchAll(
      /<a\s+[^>]*href="(https?:\/\/(?!search\.brave)[^"]+)"[^>]*>[\s\S]*?<div\s+class="[^"]*title[^"]*"[^>]*>([\s\S]*?)<\/div>/gi,
    ),
  ];

  for (const m of titleMatches) {
    if (results.length >= maxResults) break;
    const link = m[1];
    const title = stripHtml(m[2] ?? "");
    const postIndex = m.index + m[0].length;
    const following = html.slice(postIndex, postIndex + 900);
    const descMatch =
      following.match(
        /<div\s+class="[^"]*snippet-description[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
      ) || following.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    const snippet = stripHtml(descMatch?.[1] ?? "");

    if (title && link) {
      results.push({ title, snippet, link });
    }
  }
  return results;
}

export async function searchWikipedia(
  query: string,
  maxResults: number,
): Promise<SearchResult[]> {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
  const response = await fetch(url, {
    headers: {
      "User-Agent": "KairoBot/1.0 (agent-websearch; support@kairobot.ai)",
      Accept: "application/json",
    },
  });
  if (!response.ok) return [];

  const data = await response.json();
  const items = (data?.query?.search || []).slice(0, maxResults);
  return items.map((item: any) => ({
    title: item.title,
    snippet: stripHtml(item.snippet || ""),
    link: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, "_"))}`,
  }));
}
