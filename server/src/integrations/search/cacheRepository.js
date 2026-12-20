import { createHash } from "node:crypto";
import { LIMITS } from "../../constants/limits.js";
import { normalizeText } from "../../algorithms/preprocessing.js";
import { SearchCacheModel } from "./cacheModel.js";

export function buildCacheKey({ query, provider, scope = "global", region = "", options = {} }) {
  const payload = JSON.stringify({
    query: normalizeText(query),
    provider: String(provider || "").trim().toLowerCase(),
    scope: String(scope || "global").trim().toLowerCase(),
    region: normalizeText(region),
    options,
  });
  return createHash("sha256").update(payload).digest("hex");
}

export function createSearchCacheRepository({
  model = SearchCacheModel,
  isConnected = () => false,
} = {}) {
  return {
    async get(keyParams) {
      if (!isConnected()) return null;
      try {
        const cacheKey = buildCacheKey(keyParams);
        const entry = await model
          .findOne({ cacheKey, expiresAt: { $gt: new Date() } }, { results: 1, _id: 0 })
          .lean();
        return entry ? entry.results : null;
      } catch {
        // Cache failures should never break live search.
        return null;
      }
    },

    async set(keyParams, results) {
      // Never cache failures or non-array responses.
      if (!isConnected() || !Array.isArray(results)) return;
      try {
        const cacheKey = buildCacheKey(keyParams);
        const sanitized = results.map((item) => ({
          name: String(item.name || "").slice(0, 200),
          description: String(item.description || "").slice(0, 500),
          url: String(item.url || ""),
          canonicalUrl: String(item.canonicalUrl || ""),
          source: String(item.source || keyParams.provider || "unknown"),
          language: String(item.language || "").slice(0, 60),
          stars: typeof item.stars === "number" ? item.stars : null,
          topics: Array.isArray(item.topics) ? item.topics.slice(0, 10) : [],
          updatedAt: String(item.updatedAt || ""),
        }));
        const expiresAt = new Date(Date.now() + LIMITS.CACHE_TTL_MS);

        await model.findOneAndUpdate(
          { cacheKey },
          {
            cacheKey,
            provider: String(keyParams.provider || "unknown"),
            scope: String(keyParams.scope || "global"),
            region: normalizeText(keyParams.region || ""),
            query: normalizeText(keyParams.query || ""),
            results: sanitized,
            expiresAt,
          },
          { upsert: true, returnDocument: "after" },
        );
      } catch {
        // Best-effort cache write; ignore silently.
      }
    },
  };
}
