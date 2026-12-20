import { logger } from "../../utils/logger.js";
import { extractKeywords } from "../../algorithms/keywordExtraction.js";
import { rankProjects } from "../../algorithms/ranking.js";
import { generateOwnerToken } from "../../utils/cookies.js";
import { createRuleBasedSuggestionProvider } from "./suggestionEngine.js";

export const ANALYSIS_DISCLAIMER =
  "RelavanSee measures textual relevancy and vocabulary overlap across retrieved public metadata only. It cannot guarantee originality, legal uniqueness, patent eligibility, or plagiarism detection.";

export function createAnalysisService({
  searchOrchestrator,
  suggestionProvider = createRuleBasedSuggestionProvider(),
  historyRepository = null,
  isDatabaseConnected = () => false,
}) {
  return {
    async analyzeIdea(input, ownerId = null) {
      const {
        title = "",
        description,
        category = "Other",
        scope = "global",
        region = "",
        save = false,
      } = input;

      const keywords =
        Array.isArray(input.keywords) && input.keywords.length > 0
          ? input.keywords
          : extractKeywords(description);

      const { projects, sourceCoverage } = await searchOrchestrator.search(
        keywords,
        { scope, region },
      );

      const { matches, highestScore, similarityBand } = rankProjects(
        description,
        projects,
        { scope, region },
      );

      const regionalMatches = matches.filter((m) => m.regionMatch);
      const widerMatches = matches.filter((m) => !m.regionMatch);

      const enrichedCoverage = {
        ...sourceCoverage,
        regionalCount: scope === "global" ? 0 : regionalMatches.length,
        widerCount: scope === "global" ? matches.length : widerMatches.length,
      };

      const suggestions = await suggestionProvider.generate({
        title,
        description,
        category,
        keywords,
        matches,
        scope,
        region,
      });

      const analysisTimestamp = new Date();

      const reportPayload = {
        title,
        description,
        idea: description,
        category,
        scope,
        region,
        keywords,
        highestScore,
        similarityBand: matches.length === 0 ? "none" : similarityBand.key,
        similarityBandLabel: similarityBand.label,
        matches,
        regionalMatches: scope === "global" ? [] : regionalMatches,
        widerMatches: scope === "global" ? matches : widerMatches,
        suggestions,
        sourceCoverage: enrichedCoverage,
        searchProviders: sourceCoverage.succeededProviders,
        suggestionEngine: suggestionProvider.name || "rule-based",
        analysisTimestamp,
        explanation:
          "Descriptions and project metadata are lowercased, stripped of punctuation and common filler words, weighted with TF-IDF, and compared via cosine similarity (dot product divided by vector magnitudes). Scores are heuristic percentages between 0 and 100. Any regional keyword matching is shown separately and is never added to the similarity percentage.",
        disclaimer: ANALYSIS_DISCLAIMER,
      };

      let saved = false;
      let saveStatus = save ? "not_attempted" : "not_requested";
      let savedReportId = null;
      let effectiveOwner = ownerId;
      let setCookie = false;

      if (save) {
        if (!isDatabaseConnected() || !historyRepository) {
          saveStatus = "database_unavailable";
        } else {
          try {
            effectiveOwner = ownerId || generateOwnerToken();
            const { report } = await historyRepository.create(
              effectiveOwner,
              reportPayload,
            );
            saved = true;
            saveStatus = "saved";
            savedReportId = report?.id || null;
            setCookie = true;
          } catch {
            // Return the completed analysis even if saving fails.
            logger.warn("Report persistence failed", { code: "REPORT_SAVE_FAILED" });
            saveStatus = "save_failed";
          }
        }
      }

      return {
        report: {
          ...reportPayload,
          id: savedReportId,
          saved,
          saveStatus,
        },
        ownerId: setCookie ? effectiveOwner : null,
      };
    },
  };
}
