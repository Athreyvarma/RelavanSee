import { isSafeHttpUrl, canonicalizeUrl } from "../../utils/url.js";

/**
 * Normalize a raw result from any provider into the shared project metadata shape.
 * Drops entries without a safe http/https URL.
 */
export function normalizeProjectResult(raw, defaultSource = "github") {
  if (!raw || typeof raw !== "object") return null;
  const rawUrl = raw.url || raw.html_url || raw.link || "";
  if (!isSafeHttpUrl(rawUrl)) return null;

  const canonicalUrl = canonicalizeUrl(rawUrl);
  if (!canonicalUrl) return null;

  const name = String(raw.name || raw.full_name || raw.title || "").trim();
  if (!name) return null;

  return {
    name: name.slice(0, 200),
    description: typeof raw.description === "string"
      ? raw.description.trim().slice(0, 500)
      : typeof raw.snippet === "string"
        ? raw.snippet.trim().slice(0, 500)
        : "",
    url: rawUrl.trim(),
    canonicalUrl,
    source: String(raw.source || defaultSource).trim().toLowerCase(),
    language: typeof raw.language === "string" ? raw.language.trim() : "",
    stars:
      typeof raw.stars === "number"
        ? raw.stars
        : typeof raw.stargazers_count === "number"
          ? raw.stargazers_count
          : null,
    topics: Array.isArray(raw.topics)
      ? raw.topics.filter((topic) => typeof topic === "string").slice(0, 10)
      : [],
    updatedAt:
      typeof raw.updatedAt === "string"
        ? raw.updatedAt
        : typeof raw.updated_at === "string"
          ? raw.updated_at
          : "",
  };
}

export function dedupeByCanonicalUrl(items) {
  const seen = new Set();
  const deduped = [];
  for (const item of items) {
    const key = item.canonicalUrl || canonicalizeUrl(item.url);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }
  return deduped;
}
