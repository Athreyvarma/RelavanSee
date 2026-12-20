import { CATEGORIES, SEARCH_SCOPES } from "../../constants/categories.js";
import { LIMITS } from "../../constants/limits.js";
import { isSafeHttpUrl } from "../../utils/url.js";
import { isValidObjectId } from "./repository.js";

export function validateSaveReportBody(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  const rawDescription =
    typeof body.description === "string"
      ? body.description
      : typeof body.idea === "string"
        ? body.idea
        : "";
  const description = rawDescription.trim();

  if (
    description.length < LIMITS.MIN_DESCRIPTION_LENGTH ||
    description.length > LIMITS.MAX_DESCRIPTION_LENGTH
  ) {
    return {
      ok: false,
      message: `Description must be between ${LIMITS.MIN_DESCRIPTION_LENGTH} and ${LIMITS.MAX_DESCRIPTION_LENGTH} characters.`,
    };
  }

  const title =
    typeof body.title === "string"
      ? body.title.trim().slice(0, LIMITS.MAX_TITLE_LENGTH)
      : "";
  const category = CATEGORIES.includes(body.category) ? body.category : "Other";
  const scope = SEARCH_SCOPES.includes(body.scope) ? body.scope : "global";
  const region =
    scope !== "global" && typeof body.region === "string"
      ? body.region.trim().slice(0, LIMITS.MAX_REGION_LENGTH)
      : "";

  const matches = Array.isArray(body.matches)
    ? body.matches
        .filter((item) => item && typeof item === "object" && isSafeHttpUrl(item.url))
        .slice(0, LIMITS.MAX_COMBINED_RESULTS)
        .map((item) => ({
          name: String(item.name || "").slice(0, 200),
          description: String(item.description || "").slice(0, 500),
          url: String(item.url),
          canonicalUrl: String(item.canonicalUrl || ""),
          source: String(item.source || "github").slice(0, 40),
          language: String(item.language || "").slice(0, 60),
          stars: typeof item.stars === "number" ? item.stars : null,
          topics: Array.isArray(item.topics)
            ? item.topics.filter((t) => typeof t === "string").slice(0, 10)
            : [],
          updatedAt: String(item.updatedAt || ""),
          score: Math.max(0, Math.min(100, Math.round(Number(item.score) || 0))),
          similarityBand: String(item.similarityBand || "low"),
          shared: Array.isArray(item.shared)
            ? item.shared.filter((t) => typeof t === "string").slice(0, 20)
            : [],
          unmatched: Array.isArray(item.unmatched)
            ? item.unmatched.filter((t) => typeof t === "string").slice(0, 20)
            : [],
          regionMatch: Boolean(item.regionMatch),
          scopeLabel: String(item.scopeLabel || "global"),
          regionalRelevanceNote: String(item.regionalRelevanceNote || "").slice(0, 240),
        }))
    : [];

  const highestScore = matches.reduce((max, item) => Math.max(max, item.score), 0);

  return {
    ok: true,
    value: {
      title,
      description,
      idea: description,
      category,
      scope,
      region,
      keywords: Array.isArray(body.keywords)
        ? body.keywords.filter((k) => typeof k === "string").slice(0, 15)
        : [],
      highestScore,
      similarityBand:
        typeof body.similarityBand === "string" ? body.similarityBand : "none",
      matches,
      suggestions: Array.isArray(body.suggestions)
        ? body.suggestions
            .filter((s) => s && typeof s.title === "string" && typeof s.rationale === "string")
            .slice(0, 10)
            .map((s) => ({
              title: s.title.slice(0, 120),
              dimension: String(s.dimension || "Differentiation").slice(0, 60),
              rationale: s.rationale.slice(0, 300),
              action: String(s.action || "").slice(0, 300),
            }))
        : [],
      sourceCoverage:
        body.sourceCoverage && typeof body.sourceCoverage === "object"
          ? body.sourceCoverage
          : {},
      searchProviders: Array.isArray(body.searchProviders)
        ? body.searchProviders.filter((p) => typeof p === "string").slice(0, 5)
        : ["github"],
    },
  };
}

export function validateHistoryQuery(query) {
  const q = typeof query?.q === "string" ? query.q.trim().slice(0, 100) : "";
  const rawCat = typeof query?.category === "string" ? query.category.trim() : "";
  const category =
    rawCat === "All" || CATEGORIES.includes(rawCat) ? rawCat : "";
  const rawSort = typeof query?.sort === "string" ? query.sort.trim() : "newest";
  const sort = ["newest", "oldest", "score"].includes(rawSort) ? rawSort : "newest";
  return { ok: true, value: { q, category, sort } };
}

export function validateHistoryIdParam(params) {
  const id = typeof params?.id === "string" ? params.id.trim() : "";
  if (!isValidObjectId(id)) {
    return { ok: false, message: "Report ID must be a valid MongoDB ObjectId." };
  }
  return { ok: true, value: { id } };
}
