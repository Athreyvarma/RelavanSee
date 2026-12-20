# Testing Guide

## Automated Tests

RelavanSee uses the built-in Node.js test runner (`node --test`) with `supertest` and `assert/strict`. External providers are mocked in unit and integration tests so tests run deterministically offline without touching production data.

Run the suite:

```powershell
npm test
```

### Coverage

- **Unit tests (`tests/unit/`):**
  - `algorithms.test.js`: normalization, null/non-string safety, stopword removal, filler-word rejection, domain keyword prioritization, query generation, TF-IDF, cosine similarity (identical, unrelated, empty, zero-magnitude, clamped `[0, 100]`), ranking (no literal `"null"` injection, regional keyword boost kept separate from textual score, empty results).
  - `validation.test.js`: rejects empty, whitespace, wrong-type, short (`<10`), too-long (`>1000`), generic/placeholder text, invalid category/scope, missing region for regional/national scope; accepts valid `description` and legacy `idea` alias.
  - `suggestions.test.js`: deterministic rule-based differentiation suggestions for food donation, education, and regional context.
  - `cache-and-providers.test.js`: `MOCK_MODE` default `false` and disabled in production, normalized cache key hashing (query, provider, scope, region, options), canonical GitHub URL deduplication, GitHub rate-limit and malformed-JSON handling, hackathon provider disabled without key, never caching provider failures.
- **Integration tests (`tests/integration/`):**
  - `api.test.js`: `/api/health` (app vs DB state, `mockMode`, security headers), JSON `404` on unknown `/api/*`, nested SPA fallback serving `index.html`, `/api/check-idea` validation (`400`), empty search (`200`) vs outage (`503`), DB-unavailable graceful behavior (`saveStatus: "database_unavailable"`), DB-write-failure graceful behavior (`saveStatus: "save_failed"`), strict session cookie ownership across `GET /api/history`, `GET /api/history/:id`, `DELETE /api/history/:id`, and `GET /api/dashboard/stats`, plus invalid ObjectId handling (`400`).

### Release checks

The original suite passed 20 tests after building. Before a build, its SPA test failed because it expected generated assets. The revised test uses an HTML fixture.

- All 23 tests passed, including dashboard aggregation with more than 200 records, session and expiry filtering, and provider URL checks. The aggregation test uses Mingo in memory.
- The Vite production build succeeded. Route splitting reduced the entry JavaScript from 800.44 KB to 293.01 KB. Other chunks load as needed.
- Browser checks opened Home, History and Dashboard at 1366 px and 390 px. A desktop search for “Food donation app” returned HTTP 200 with mock mode disabled.
- The browser review ran without a database. Live Atlas writes, TTL cleanup and the deployed service still require separate verification.

### Deployment smoke test

Check /api/health for a connected database. Submit a new idea, refresh History and open the saved result. Check Dashboard totals. Confirm the report is absent in a private window, then remove the test report in the original session.
