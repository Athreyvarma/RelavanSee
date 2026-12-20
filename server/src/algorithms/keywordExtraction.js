import { LIMITS } from "../constants/limits.js";
import { LOW_INFO_TOKENS } from "../constants/stopwords.js";
import { preprocessText } from "./preprocessing.js";

/**
 * Extract meaningful, deduplicated domain keywords ordered by importance.
 * Terms that appear multiple times or are longer/more specific rank higher,
 * avoiding weak queries built from filler words like "mobile" or "connect".
 */
export function extractKeywords(text, maxKeywords = LIMITS.MAX_EXTRACTED_KEYWORDS) {
  const tokens = preprocessText(text).filter(
    (token) => !LOW_INFO_TOKENS.has(token),
  );
  if (tokens.length === 0) return [];

  const counts = new Map();
  const firstIndex = new Map();
  tokens.forEach((token, index) => {
    counts.set(token, (counts.get(token) || 0) + 1);
    if (!firstIndex.has(token)) firstIndex.set(token, index);
  });

  const ranked = [...counts.entries()].sort(([termA, countA], [termB, countB]) => {
    // Simple deterministic weight: frequency first, then term specificity (length capped).
    const scoreA = countA * 3 + Math.min(termA.length, 12) * 0.25;
    const scoreB = countB * 3 + Math.min(termB.length, 12) * 0.25;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return firstIndex.get(termA) - firstIndex.get(termB);
  });

  return ranked.slice(0, maxKeywords).map(([term]) => term);
}

/**
 * Build up to 2 focused search queries from extracted keywords.
 * Primary query uses the top 3 terms; fallback broadens to top 2 if needed.
 */
export function buildSearchQueries(keywords, { maxQueries = 2 } = {}) {
  if (!Array.isArray(keywords) || keywords.length === 0) return [];
  const queries = [];
  const primary = keywords.slice(0, 3).join(" ");
  if (primary) queries.push(primary);

  if (maxQueries > 1 && keywords.length > 3) {
    const secondary = [keywords[0], keywords[3], keywords[4]]
      .filter(Boolean)
      .join(" ");
    if (secondary && secondary !== primary) {
      queries.push(secondary);
    }
  } else if (maxQueries > 1 && keywords.length === 3) {
    const broader = keywords.slice(0, 2).join(" ");
    if (broader && broader !== primary) {
      queries.push(broader);
    }
  }

  return queries.slice(0, maxQueries);
}
