import { getApiKey } from "./config.js";

const BASE_URL = "https://api.apollo.io/api/v1";

async function request(
  method: "GET" | "POST",
  path: string,
  body?: Record<string, any>
): Promise<any> {
  const url = `${BASE_URL}${path}`;
  const headers: Record<string, string> = {
    "x-api-key": getApiKey(),
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const res = await fetch(url, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (res.status === 429) {
    const retryAfter = res.headers.get("Retry-After") || "unknown";
    throw new Error(`Rate limited. Retry after ${retryAfter}s`);
  }

  if (!res.ok) {
    const text = await res.text();
    let detail: string;
    try {
      detail = JSON.stringify(JSON.parse(text));
    } catch {
      detail = text;
    }
    throw new Error(`Apollo API ${res.status}: ${detail}`);
  }

  return res.json();
}

export function apiGet(path: string): Promise<any> {
  return request("GET", path);
}

export function apiPost(path: string, body: Record<string, any>): Promise<any> {
  return request("POST", path, body);
}
