import { LIMITS } from "../../constants/limits.js";
import { badGatewayError, serviceUnavailableError } from "../../utils/errors.js";
import { normalizeProjectResult } from "../search/providerInterface.js";

export function mapSourceFromUrl(rawUrl) {
  try {
    const { protocol, hostname, username, password, port } = new URL(rawUrl);
    if (protocol !== "https:" || username || password || port) return null;
    for (const [domain, source] of [["devpost.com", "devpost"], ["devfolio.co", "devfolio"]]) {
      if (hostname === domain || hostname.endsWith("." + domain)) return source;
    }
  } catch {
    // Invalid search result URLs are discarded.
  }
  return null;
}

/**
 * Optional second provider for Devpost / Devfolio hackathon discovery via a
 * compliant web search API (Google Programmable Search, Serper, or Brave).
 * Disabled gracefully when no API key/provider is configured.
 */
export function createHackathonProvider({
  provider = "",
  apiKey = "",
  searchEngineId = "",
  fetchImpl = fetch,
  timeoutMs = LIMITS.REQUEST_TIMEOUT_MS,
} = {}) {
  const normalizedProvider = String(provider || "").trim().toLowerCase();
  const enabled =
    Boolean(apiKey) &&
    (normalizedProvider === "serper" ||
      normalizedProvider === "brave" ||
      (normalizedProvider === "google" && Boolean(searchEngineId)));

  return {
    name: enabled ? `hackathon:${normalizedProvider}` : "hackathon",
    enabled,

    async search(query, { perPage = LIMITS.HACKATHON_PER_PAGE } = {}) {
      if (!enabled) return [];

      const scopedQuery = `(${query}) (site:devpost.com OR site:devfolio.co)`;
      const count = Math.max(1, Math.min(perPage, 10));

      let response;
      try {
        if (normalizedProvider === "google") {
          const url = new URL("https://www.googleapis.com/customsearch/v1");
          url.searchParams.set("key", apiKey);
          url.searchParams.set("cx", searchEngineId);
          url.searchParams.set("q", scopedQuery);
          url.searchParams.set("num", String(count));
          response = await fetchImpl(url, {
            signal: AbortSignal.timeout(timeoutMs),
          });
        } else if (normalizedProvider === "serper") {
          response = await fetchImpl("https://google.serper.dev/search", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-API-KEY": apiKey,
            },
            body: JSON.stringify({ q: scopedQuery, num: count }),
            signal: AbortSignal.timeout(timeoutMs),
          });
        } else {
          const url = new URL("https://api.search.brave.com/res/v1/web/search");
          url.searchParams.set("q", scopedQuery);
          url.searchParams.set("count", String(count));
          response = await fetchImpl(url, {
            headers: {
              Accept: "application/json",
              "X-Subscription-Token": apiKey,
            },
            signal: AbortSignal.timeout(timeoutMs),
          });
        }
      } catch {
        throw serviceUnavailableError(
          "Hackathon web search provider could not be reached or timed out.",
        );
      }

      if (response.status === 429 || response.status === 403) {
        throw serviceUnavailableError(
          "Hackathon search provider rate limit reached.",
        );
      }
      if (!response.ok) {
        throw badGatewayError(
          `Hackathon search provider responded with status ${response.status}.`,
        );
      }

      let payload;
      try {
        payload = await response.json();
      } catch {
        throw badGatewayError("Hackathon search provider returned invalid JSON.");
      }

      const rawItems =
        normalizedProvider === "google"
          ? payload?.items
          : normalizedProvider === "serper"
            ? payload?.organic
            : payload?.web?.results;

      if (!Array.isArray(rawItems)) return [];

      return rawItems
        .map((item) => {
          const rawUrl = item.link || item.url || "";
          const source = mapSourceFromUrl(rawUrl);
          if (!source) return null;
          return normalizeProjectResult(
            {
              name: item.title,
              description: item.snippet || item.description || "",
              url: rawUrl,
              source,
            },
            source,
          );
        })
        .filter(Boolean);
    },
  };
}
