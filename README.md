# RelavanSee

> *"Check your idea's originality before the world checks it for you."*

**Live deployment:** https://relavansee.onrender.com  
**Repository:** https://github.com/Athreyvarma/RelavanSee

RelavanSee helps students, developers, and hackathon participants quickly check whether similar public projects already exist before investing weeks building. Describe your idea, discover related repositories, inspect transparent textual overlap, and explore practical directions to differentiate.

> **Honest framing:** RelavanSee measures relevancy and textual similarity across retrieved public project metadata only. It cannot guarantee originality, legal uniqueness, patent eligibility, or plagiarism detection.

[Desktop home page](docs/home-1366.jpg) · [Mobile home page](docs/home-390.jpg)

## How it works

### 1. Describe the idea

A student wants to connect restaurants with nearby NGOs to redistribute surplus food. They choose a global search and enable saving the report for seven days.

![Analysis form with Smart Surplus Food Redistribution, global search and saving enabled](docs/workflow-input.jpg)

### 2. Review matches and suggestions

In this example, RelavanSee analyzed 10 GitHub repositories. The closest text match scored **30%**. This score measures overlap in wording. It cannot establish how original the idea is. Suggested improvements include prioritizing pickups by expiry time and matching donations to NGO demand.

![Saved analysis showing the 30% top match, shared keywords and suggested improvements](docs/workflow-score.jpg)

### 3. Reopen a saved report

The dashboard summarizes analyses saved in the current browser session. Select **Smart Surplus Food Redistribution** under **Recent saved analyses** to revisit the report.

![Dashboard with one saved analysis, a 30% average top match and a link to the food redistribution report](docs/workflow-dashboard.jpg)

## Problem & Solution

- **Problem:** Manually searching multiple repositories and comparing project ideas takes hours and is easy to skip during hackathons or capstone planning.
- **Solution:** RelavanSee extracts meaningful domain keywords, searches GitHub (plus optional Devpost/Devfolio web search), scores overlap using deterministic TF-IDF + cosine similarity, surfaces matched/unmatched terms, and suggests rule-based differentiation opportunities.

## Key Features

- **Landing Page:** Clear overview, interactive example ideas, How It Works, Similarity Engine explanation, FAQ, and honest disclaimer.
- **Idea Analysis Form:** Optional title & category (11 categories), required description (10–1,000 characters), live counter, validation, clear/retry, double-submit guard, and **Global / National / Regional** search scope.
- **Scope-Aware Search Discovery:** GitHub Search API primary provider (works without a key; optional `GITHUB_TOKEN`), optional compliant hackathon provider (`google`, `serper`, or `brave` restricted to `devpost.com` and `devfolio.co`), canonical URL deduplication, 24-hour MongoDB search cache (never caches failures or private idea text), and local-only `MOCK_MODE=true` fixtures (disabled in production).
- **Transparent Similarity Engine:** Pure JavaScript normalization, stopword & filler removal, TF-IDF weighting, cosine similarity (`0–100%`), and heuristic bands (`0–29` low, `30–59` moderate, `60–79` high, `80–100` very high). Regional keyword matching is kept strictly separate from textual similarity scores, and wider results are always grouped separately.
- **Rule-Based Differentiation Engine:** Deterministic suggestions framed strictly as opportunities to investigate (expiry prioritization, offline use, accessibility, regional languages, CI/CD integration, measurable outcomes).
- **Session-Isolated History & Dashboard:** Anonymous random HttpOnly session cookie, 7-day MongoDB TTL retention, search/filter/sort, delete confirmation, revise & re-analyze, and a real-data-only Dashboard with Recharts visualizations.
- **Printable Report:** Browser `@media print` stylesheet (no external PDF library required).

## Tech Stack

- **Frontend:** React 19, Vite 7, Tailwind CSS 4, React Router DOM 7, Lucide React, Recharts 3
- **Backend:** Node.js (ES modules), Express 5, Helmet, `express-rate-limit`
- **Database:** MongoDB Atlas with Mongoose 9.13.6 (`Report` 7-day TTL + `SearchCache` 24-hour TTL)
- **Testing:** Built-in `node:test`, `assert/strict`, `supertest`
- **Deployment:** Render (single Node.js web service serving the Vite production build)

## Architecture

```mermaid
flowchart LR
  UI["React + Vite + Tailwind"] --> API["Express 5 API (Helmet, Rate Limit, Validator)"]
  API --> CTRL["Controllers"]
  CTRL --> SVC["Services"]
  SVC --> ALGO["Algorithms (TF-IDF + Cosine)"]
  SVC --> PROV["Search Providers (GitHub, Optional Hackathon, Mock)"]
  SVC --> REPO["Repositories (Mongoose)"]
  REPO --> DB[("MongoDB Atlas")]
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full layer breakdown.

## Folder Structure

```text
RelavanSee/
  client/
    index.html, vite.config.js
    src/
      App.jsx, main.jsx, index.css
      constants/, utils/, services/, hooks/
      components/ (common, layout, analysis, history, dashboard)
      pages/ (Landing, Analyze, Results, History, Dashboard, NotFound)
  server/
    src/
      app.js, server.js
      config/ (environment.js, database.js)
      constants/, utils/, middleware/
      algorithms/ (preprocessing, keywordExtraction, tfidf, cosineSimilarity, ranking)
      integrations/ (github/, hackathon/, search/)
      modules/ (health/, analysis/, history/, dashboard/)
  tests/
    unit/, integration/
  docs/ (ARCHITECTURE.md, API.md, TESTING.md, CODE0_USAGE.md, screenshots)
  .env.example, .gitignore, .node-version, package.json, package-lock.json
```

## Local Setup (Windows PowerShell)

**Prerequisites:** Node.js `>=22.13.0 <25` (`.node-version` uses `24`), npm, and optionally a MongoDB Atlas or local MongoDB URI.

```powershell
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
# Set MONGODB_URI in .env to enable saved reports.
npm test
npm run build
npm start
```

Open `http://localhost:5500` and check `http://localhost:5500/api/health`. For development with hot reload, run `npm run dev` and open the Vite URL (default `http://localhost:5173`, which proxies `/api` to port `5500`).

## Environment Variables

Only variables actually read by the application are listed in `.env.example`:

| Variable | Required | Purpose |
|---|---|---|
| `NODE_ENV` | Optional | `development` or `production` |
| `PORT` | Optional | HTTP port (defaults to `5500`) |
| `MONGODB_URI` | Optional* | MongoDB connection string for 7-day history and 24-hour search cache |
| `GITHUB_TOKEN` | Optional | Raises GitHub Search API rate limits |
| `SEARCH_PROVIDER` | Optional | `google`, `serper`, or `brave` to enable Devpost/Devfolio search |
| `SEARCH_API_KEY` | Optional | API key for the chosen `SEARCH_PROVIDER` |
| `SEARCH_ENGINE_ID` | Optional | Required only when `SEARCH_PROVIDER=google` |
| `MOCK_MODE` | Optional | `true` serves sample fixtures offline (default `false`; disabled in production) |
| `CORS_ORIGIN` | Optional | Comma-separated origins if serving frontend separately |
| `COOKIE_SECURE` | Optional | Overrides cookie `Secure` flag (defaults to `true` in production) |

*Without `MONGODB_URI`, live idea analysis still works; history and dashboard clearly report `503` unavailable.

## Similarity Algorithm (Plain Explanation)

1. Lowercase text, remove punctuation, tokenize, and drop English stopwords and generic filler terms (`app`, `mobile`, `connect`, `system`, etc.).
2. Rank remaining domain keywords by frequency and term specificity; build up to 2 focused queries per provider.
3. Combine the user's description and each retrieved project's name, description, and topics into a corpus.
4. Compute normalized Term Frequency (TF), smoothed Inverse Document Frequency (IDF), and dense TF-IDF vectors.
5. Calculate cosine similarity: `(A · B) / (||A|| × ||B||)` and clamp to `0–100%`.
6. Classify the highest retrieved score into a heuristic band (`0–29` low, `30–59` moderate, `60–79` high, `80–100` very high).

## API Summary

See [docs/API.md](docs/API.md) for full request/response envelopes:
- `GET /api/health`
- `POST /api/check-idea`
- `POST /api/history`
- `GET /api/history`
- `GET /api/history/:id`
- `DELETE /api/history/:id`
- `GET /api/dashboard/stats`

## Verification

All 23 automated tests passed. The production build succeeded and npm audit reported zero known vulnerabilities at review time. See the [test record](docs/TESTING.md) for coverage and remaining live checks.

## Deployment (Render)

Use one Render Node.js web service connected to this repository:
- **Build command:** `npm ci --include=dev && npm run build`
- **Start command:** `npm start`
- **Environment variables:** `NODE_ENV=production`, `MONGODB_URI=<your-atlas-uri>` (plus optional `GITHUB_TOKEN`, `SEARCH_PROVIDER`, `SEARCH_API_KEY`).
- **Health check path:** `/api/health`

## Known Limitations & Future Improvements

- Textual similarity misses synonyms/paraphrases and private or commercial projects not indexed publicly.
- Regional search uses **keyword-based regional relevance** rather than verified geolocation metadata.
- GitHub rate limits can interrupt searches. Results vary as public repositories change.
- Saved history belongs to the current browser session. MongoDB removes expired documents asynchronously.

## AI development experience

ChatGPT helped build the prototype and review the release. Antigravity helped organize the MERN code into layers and wrote tests. The following activities used the Code0 VS Code extension.

1. **Dependency audit.** Code0 traced two critical package findings to the MongoDB driver under Mongoose. I installed Mongoose 9.13.6 manually and confirmed driver 7.9.1 with npm ls. The audit cleared, all 20 existing tests passed and the build succeeded.
2. **Request flow.** Code0 mapped the path from the React form through Express to search and persistence. I checked the health endpoint before and after configuring Atlas and tried the local app. History was unavailable until the connection succeeded.
3. **Improvement plan.** Code0 proposed dashboard aggregation fixes, stricter provider URL validation and loading secondary pages on demand. ChatGPT implemented the changes separately and ran the expanded tests and browser checks. All 23 tests passed. The entry script fell from 800 KB to 293 KB before compression.

[Code0 verification notes](docs/CODE0_USAGE.md)
