import { LIMITS } from "../../constants/limits.js";
import { buildSearchQueries } from "../../algorithms/keywordExtraction.js";
import { serviceUnavailableError } from "../../utils/errors.js";
import { dedupeByCanonicalUrl, normalizeProjectResult } from "./providerInterface.js";

/**
 * Coordinates one or more replaceable search providers with:
 * - Local-first query order when scope is national/regional
 * - Bounded request count per provider
 * - 24h MongoDB caching (never caches failures)
 * - Canonical URL deduplication
 * - Explicit source coverage tracking (never turns outage into empty results)
 */
export function createSearchOrchestrator({
  providers = [],
  cacheRepository = null,
  mockMode = false,
} = {}) {
  const activeProviders = providers.filter((provider) => provider && provider.enabled);

  async function runProviderQuery(provider, query, { scope, region, perPage }) {
    const cacheParams = {
      query,
      provider: provider.name,
      scope,
      region,
      options: { perPage, urlPolicy: 2 },
    };

    if (cacheRepository && !provider.isMock) {
      const cached = await cacheRepository.get(cacheParams);
      if (Array.isArray(cached)) {
        return {
          items: cached
            .map((entry) => normalizeProjectResult(entry, entry.source || provider.name))
            .filter(Boolean),
          fromCache: true,
        };
      }
    }

    const rawItems = await provider.search(query, { perPage });
    const normalized = rawItems
      .map((entry) => normalizeProjectResult(entry, entry.source || provider.name))
      .filter(Boolean);

    if (cacheRepository && !provider.isMock) {
      await cacheRepository.set(cacheParams, normalized);
    }

    return { items: normalized, fromCache: false };
  }

  return {
    getProviderNames() {
      return activeProviders.map((provider) => provider.name);
    },

    async search(keywords, { scope = "global", region = "" } = {}) {
      if (activeProviders.length === 0) {
        throw serviceUnavailableError("No search providers are currently enabled.");
      }

      const baseQueries = buildSearchQueries(keywords, {
        maxQueries: LIMITS.MAX_GITHUB_QUERIES,
      });
      const primaryQuery = baseQueries[0] || keywords.slice(0, 2).join(" ");
      const trimmedRegion = scope !== "global" ? String(region || "").trim() : "";

      const requestedProviders = activeProviders.map((p) => p.name);
      const succeededProviders = new Set();
      const failedProviders = [];
      let collected = [];
      let cacheHits = 0;

      for (const provider of activeProviders) {
        const providerPerPage = provider.name.startsWith("hackathon")
          ? LIMITS.HACKATHON_PER_PAGE
          : LIMITS.GITHUB_PER_PAGE;

        const queriesToRun = [];
        if (trimmedRegion) {
          queriesToRun.push(`${primaryQuery} ${trimmedRegion}`);
        }
        queriesToRun.push(...baseQueries);

        let providerSucceeded = false;
        let lastError = null;
        let providerCollected = [];

        for (const q of queriesToRun.slice(0, 2)) {
          try {
            const { items, fromCache } = await runProviderQuery(provider, q, {
              scope,
              region: trimmedRegion,
              perPage: providerPerPage,
            });
            providerSucceeded = true;
            if (fromCache) cacheHits += 1;
            providerCollected = dedupeByCanonicalUrl([...providerCollected, ...items]);

            // For regional/national search, stop early if the local query gave enough hits.
            if (trimmedRegion && providerCollected.length >= LIMITS.TARGET_REGIONAL_RESULTS) {
              break;
            }
            if (!trimmedRegion && providerCollected.length >= providerPerPage) {
              break;
            }
          } catch (error) {
            lastError = error;
          }
        }

        if (providerSucceeded) {
          succeededProviders.add(provider.name);
          collected = dedupeByCanonicalUrl([...collected, ...providerCollected]);
        } else {
          failedProviders.push({
            provider: provider.name,
            reason: lastError?.message || "Provider request failed.",
          });
        }
      }

      // If every enabled provider failed, throw loudly rather than returning 0 matches.
      if (succeededProviders.size === 0) {
        const firstReason = failedProviders[0]?.reason || "All search providers are unavailable.";
        throw serviceUnavailableError(firstReason);
      }

      const finalProjects = collected.slice(0, LIMITS.MAX_COMBINED_RESULTS);

      return {
        projects: finalProjects,
        sourceCoverage: {
          requestedProviders,
          succeededProviders: [...succeededProviders],
          failedProviders,
          totalRetrieved: collected.length,
          totalAnalyzed: finalProjects.length,
          cacheHits,
          isMockData: Boolean(mockMode || activeProviders.some((p) => p.isMock)),
          hackathonEnabled: activeProviders.some((p) => p.name.startsWith("hackathon")),
          scope,
          region: trimmedRegion,
          scopeBehavior:
            scope === "global"
              ? "global_search"
              : "keyword_regional_then_wider",
        },
      };
    },
  };
}
