import { LIMITS } from "../../constants/limits.js";
import { badGatewayError, serviceUnavailableError } from "../../utils/errors.js";
import { normalizeProjectResult } from "../search/providerInterface.js";

/**
 * GitHub Search Repositories provider.
 * Works without a token using public search; optional GITHUB_TOKEN raises rate limits.
 */
export function createGitHubProvider({
  token = "",
  fetchImpl = fetch,
  timeoutMs = LIMITS.REQUEST_TIMEOUT_MS,
} = {}) {
  return {
    name: "github",
    enabled: true,

    async search(query, { perPage = LIMITS.GITHUB_PER_PAGE } = {}) {
      const safePerPage = Math.max(1, Math.min(perPage, 20));
      const url = new URL("https://api.github.com/search/repositories");
      url.searchParams.set("q", `${query} in:name,description`);
      url.searchParams.set("per_page", String(safePerPage));
      url.searchParams.set("sort", "best-match");

      const headers = {
        Accept: "application/vnd.github+json",
        "User-Agent": "RelavanSee/1.0",
        "X-GitHub-Api-Version": "2022-11-28",
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      let response;
      try {
        response = await fetchImpl(url, {
          headers,
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch {
        throw serviceUnavailableError(
          "GitHub search could not be reached or timed out. Please try again later.",
        );
      }

      if (response.status === 403 || response.status === 429) {
        const remaining = response.headers?.get?.("x-ratelimit-remaining");
        const message =
          remaining === "0"
            ? "GitHub public search rate limit reached. Try again shortly or configure GITHUB_TOKEN."
            : "GitHub search rate limited this request. Please try again shortly.";
        throw serviceUnavailableError(message);
      }

      if (!response.ok) {
        throw badGatewayError(
          `GitHub search responded with status ${response.status}.`,
        );
      }

      let payload;
      try {
        payload = await response.json();
      } catch {
        throw badGatewayError("GitHub search returned invalid JSON.");
      }

      if (!payload || !Array.isArray(payload.items)) {
        throw badGatewayError("GitHub search returned an unexpected response format.");
      }

      return payload.items
        .map((item) => normalizeProjectResult(item, "github"))
        .filter(Boolean);
    },
  };
}
