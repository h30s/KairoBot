import { type Client, createClient } from "@kairobot/api-client";

export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
}

export function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {};
  if (typeof window !== "undefined") {
    const token =
      localStorage.getItem("bearer_token") ||
      localStorage.getItem("better-auth_token");
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  return headers;
}

let clientInstance: Client | null = null;

export function getClient(): Client {
  if (!clientInstance) {
    clientInstance = createClient(undefined, {
      init: {
        credentials: "include",
      },
      headers: getAuthHeaders,
    });
  }
  return clientInstance;
}
