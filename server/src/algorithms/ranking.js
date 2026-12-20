import { classifySimilarityBand } from "../constants/categories.js";
import { normalizeText, preprocessText } from "./preprocessing.js";
import { computeTfIdfVectors } from "./tfidf.js";
import { cosineSimilarity, similarityToPercent } from "./cosineSimilarity.js";

/**
 * Determine whether a project mentions any region keyword.
 * Kept strictly separate from textual cosine similarity percentage.
 */
export function detectRegionMatch(projectText, region) {
  const normalizedRegion = normalizeText(region);
  if (!normalizedRegion) return { regionMatch: false, matchedRegionTerms: [] };

  const regionTokens = normalizedRegion
    .split(" ")
    .filter((token) => token.length >= 3);
  if (regionTokens.length === 0) {
    return { regionMatch: false, matchedRegionTerms: [] };
  }

  const haystack = normalizeText(projectText);
  const matchedRegionTerms = regionTokens.filter((token) =>
    haystack.includes(token),
  );
  return {
    regionMatch: matchedRegionTerms.length > 0,
    matchedRegionTerms: [...new Set(matchedRegionTerms)],
  };
}

function buildProjectText(project) {
  const parts = [
    typeof project?.name === "string" ? project.name : "",
    typeof project?.description === "string" ? project.description : "",
    Array.isArray(project?.topics) ? project.topics.join(" ") : "",
  ];
  return parts.filter(Boolean).join(" ");
}

/**
 * Rank retrieved projects against the user's idea description using TF-IDF
 * weighted vectors and cosine similarity.
 *
 * Regional relevance boosts affect ONLY ordering inside the regional view
 * (never added to the textual cosine similarity score itself).
 */
export function rankProjects(ideaText, projects, { scope = "global", region = "" } = {}) {
  if (!Array.isArray(projects) || projects.length === 0) {
    return {
      matches: [],
      highestScore: 0,
      similarityBand: classifySimilarityBand(-1),
    };
  }

  const queryTokens = preprocessText(ideaText);
  const queryTermSet = new Set(queryTokens);
  const docTokens = projects.map((project) =>
    preprocessText(buildProjectText(project)),
  );

  const { vectors } = computeTfIdfVectors([queryTokens, ...docTokens]);
  const queryVector = vectors[0];

  const ranked = projects.map((project, index) => {
    const projectVector = vectors[index + 1];
    const rawSimilarity = cosineSimilarity(queryVector, projectVector);
    const score = similarityToPercent(rawSimilarity);

    const projectTermSet = new Set(docTokens[index]);
    const shared = [...queryTermSet].filter((term) => projectTermSet.has(term));
    const unmatched = [...queryTermSet].filter((term) => !projectTermSet.has(term));

    const projectFullText = buildProjectText(project);
    const { regionMatch, matchedRegionTerms } =
      scope !== "global" && region
        ? detectRegionMatch(projectFullText, region)
        : { regionMatch: false, matchedRegionTerms: [] };

    const scopeLabel =
      scope === "global"
        ? "global"
        : regionMatch
          ? "regional_keyword_match"
          : "wider_search";

    const regionalRelevanceNote =
      scope === "global"
        ? ""
        : regionMatch
          ? `Keyword-based match for: ${matchedRegionTerms.join(", ")} (verified location metadata unavailable).`
          : "Retrieved from wider search; no region keywords detected in metadata.";

    return {
      ...project,
      score,
      similarityBand: classifySimilarityBand(score).key,
      shared,
      unmatched,
      regionMatch,
      scopeLabel,
      regionalRelevanceNote,
    };
  });

  // Sort strictly by region keyword match (when non-global), then textual score desc.
  ranked.sort((a, b) => {
    if (scope !== "global") {
      if (a.regionMatch !== b.regionMatch) return a.regionMatch ? -1 : 1;
    }
    if (b.score !== a.score) return b.score - a.score;
    return (b.stars || 0) - (a.stars || 0);
  });

  const highestScore = ranked.reduce((max, item) => Math.max(max, item.score), 0);
  return {
    matches: ranked,
    highestScore,
    similarityBand: classifySimilarityBand(highestScore),
  };
}
