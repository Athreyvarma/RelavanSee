import test from "node:test";
import assert from "node:assert/strict";
import { loadConfig } from "../../server/src/config/environment.js";
import { buildCacheKey } from "../../server/src/integrations/search/cacheRepository.js";
import { dedupeByCanonicalUrl } from "../../server/src/integrations/search/providerInterface.js";
import { createGitHubProvider } from "../../server/src/integrations/github/githubProvider.js";
import { createHackathonProvider } from "../../server/src/integrations/hackathon/hackathonProvider.js";
import { createSearchOrchestrator } from "../../server/src/integrations/search/searchOrchestrator.js";

test("MOCK_MODE defaults to false and is disabled in production", () => {
  assert.equal(loadConfig({}).mockMode, false);
  assert.equal(loadConfig({ MOCK_MODE: "true", NODE_ENV: "development" }).mockMode, true);
  assert.equal(loadConfig({ MOCK_MODE: "true", NODE_ENV: "production" }).mockMode, false);
});

test("cache keys include query, provider, scope, region, and options", () => {
  const k1 = buildCacheKey({ query: "food donation", provider: "github", scope: "global", region: "", options: { perPage: 10 } });
  const k2 = buildCacheKey({ query: "Food  Donation!", provider: "github", scope: "global", region: "", options: { perPage: 10 } });
  const k3 = buildCacheKey({ query: "food donation", provider: "github", scope: "regional", region: "India", options: { perPage: 10 } });
  const k4 = buildCacheKey({ query: "food donation", provider: "hackathon:serper", scope: "global", region: "", options: { perPage: 10 } });

  assert.equal(k1, k2);
  assert.notEqual(k1, k3);
  assert.notEqual(k1, k4);
});

test("deduplicates canonical GitHub URLs ignoring .git and casing", () => {
  const deduped = dedupeByCanonicalUrl([
    { name: "a", url: "https://github.com/User/Repo", canonicalUrl: "https://github.com/user/repo" },
    { name: "b", url: "https://github.com/user/repo.git/", canonicalUrl: "https://github.com/user/repo" },
  ]);
  assert.equal(deduped.length, 1);
});

test("GitHub provider maps rate limits and invalid responses properly", async () => {
  const rateLimited = createGitHubProvider({
    fetchImpl: async () => ({
      ok: false,
      status: 429,
      headers: { get: () => "0" },
    }),
  });
  await assert.rejects(() => rateLimited.search("food"), /rate limit/i);

  const badJson = createGitHubProvider({
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ unexpected: true }),
    }),
  });
  await assert.rejects(() => badJson.search("food"), /unexpected/i);
});

test("hackathon provider stays disabled without API key", () => {
  const disabled = createHackathonProvider({ provider: "serper", apiKey: "" });
  assert.equal(disabled.enabled, false);
  const enabled = createHackathonProvider({ provider: "brave", apiKey: "placeholder" });
  assert.equal(enabled.enabled, true);
});

test("search orchestrator never caches provider failures", async () => {
  let cacheWrites = 0;
  const cacheRepository = {
    get: async () => null,
    set: async () => {
      cacheWrites += 1;
    },
  };
  const failingProvider = {
    name: "github",
    enabled: true,
    search: async () => {
      throw new Error("Network down");
    },
  };
  const orchestrator = createSearchOrchestrator({
    providers: [failingProvider],
    cacheRepository,
  });

  await assert.rejects(() => orchestrator.search(["food", "donation"]));
  assert.equal(cacheWrites, 0);
});

test("hackathon searches accept only HTTPS URLs under the two provider domains", async () => {
  const urls = [
    "https://devpost.com/demo", "https://projects.devfolio.co/demo",
    "http://devpost.com/demo", "https://otherdevpost.com/demo",
    "https://devfolio.co.example.org/", "invalid", "https://devpost.com@other.org/",
  ];
  const provider = createHackathonProvider({
    provider: "serper", apiKey: "fixture",
    fetchImpl: async () => ({ ok: true, json: async () => ({
      organic: urls.map(link => ({ link, title: "Sample" })),
    }) }),
  });
  const results = await provider.search("sample");
  assert.deepEqual(results.map(r => r.url), urls.slice(0,2));
  assert.deepEqual(results.map(r => r.source), ["devpost", "devfolio"]);
});
