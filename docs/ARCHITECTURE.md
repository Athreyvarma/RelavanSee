# RelavanSee Architecture

RelavanSee uses a modular, layered MERN stack architecture inside a single root `package.json` deployment unit (Render-compatible single Node.js web service).

## High-Level Diagram

```mermaid
flowchart LR
  UI["React + Vite + Tailwind\n(Landing, Analyze, Results, History, Dashboard)"] --> API["Express 5 API\n(Helmet, Rate Limit, Validator, Error Handler)"]
  API --> CTRL["Controllers\n(HTTP only)"]
  CTRL --> SVC["Services\n(Workflow + Suggestions + DI)"]
  SVC --> ALGO["Algorithms\n(Preprocess, Keywords, TF-IDF, Cosine, Rank)"]
  SVC --> PROV["Search Orchestrator\n(GitHub, Optional Hackathon, Mock Fixtures)"]
  SVC --> REPO["Repositories\n(Mongoose Queries only)"]
  REPO --> DB[("MongoDB Atlas\nReports (7d TTL) + SearchCache (24h TTL)")]
  PROV --> GH["GitHub Search API"]
  PROV -. "Optional key" .-> HACK["Google CSE / Serper / Brave\n(Devpost & Devfolio)"]
```

## Backend Layer Responsibilities

1. **Routes (`server/src/modules/*/routes.js`):** Define endpoints and connect middleware to controllers. No business logic.
2. **Middleware (`server/src/middleware/`):** Helmet security headers, optional CORS allowlist, API/analysis rate limiters, request validation wrapper, anonymous session cookie parsing, JSON 404 for unknown API paths, centralized error handling.
3. **Controllers (`server/src/modules/*/controller.js`):** Extract validated input, invoke services, set cookies when needed, return `{ success, data, message }`. No database queries.
4. **Services (`server/src/modules/*/service.js`):** Coordinate workflows (analysis, history, dashboard) without touching Express `req`/`res`.
5. **Repositories (`server/src/modules/history/repository.js`, `server/src/integrations/search/cacheRepository.js`):** Encapsulate all MongoDB/Mongoose operations, projections, ownership filters, and duplicate prevention.
6. **Models (`model.js`, `cacheModel.js`):** Mongoose schemas, validation, indexes, and TTL expiry.
7. **Integrations (`server/src/integrations/`):** Replaceable providers (`githubProvider.js`, `hackathonProvider.js`, `mockProvider.js`) behind a common normalized interface managed by `searchOrchestrator.js`.
8. **Algorithms (`server/src/algorithms/`):** Pure JavaScript preprocessing, domain keyword extraction, TF-IDF, cosine similarity, and ranking — completely decoupled from Express and MongoDB.
9. **Validation (`validator.js`):** Pure input validators per feature.
10. **Utilities (`server/src/utils/`):** Custom `AppError` helpers, response envelopes, cookie helpers, safe/canonical URL helpers, structured logger (omits secrets and full user idea text).

## Key Design Decisions

- **Honest regional scope:** Geographic search is strictly keyword-based regional relevance. Regional keyword boosts affect ordering inside the regional section only and never alter the textual cosine similarity percentage. Wider search results are always grouped and labeled separately.
- **Safe caching:** `SearchCache` keys use SHA-256 hashes of normalized `{ query, provider, scope, region, options }`. Failures and private idea descriptions are never cached.
- **Backward compatibility:** `Report` retains the legacy `idea` field alongside `description` so older MongoDB records stay readable.
- **Mock safety:** `MOCK_MODE` defaults to `false`, is disabled when `NODE_ENV=production`, and never silently substitutes sample data when a live provider fails.
