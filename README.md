# RelavanSee

*Check your idea’s originality before the world checks it for you.*

RelavanSee helps students and hackathon teams find projects similar to their idea. Describe what you want to build, compare it with public GitHub repositories, and explore ways to make it more useful.

---

## 🚀 Live Demo

**[Try RelavanSee](https://relavansee.onrender.com)** · [View the walkthrough](#how-it-works) · [Read the Code0 notes](docs/CODE0_USAGE.md)

Try the **Food donation** example and select **Analyze Idea**. The free Render service may take a minute to wake up after inactivity.

---

## 🧩 Tech Stack

* **React, Vite & Tailwind CSS** — Responsive forms and results pages
* **Node.js & Express** — REST API, input validation and rate limiting
* **MongoDB Atlas & Mongoose** — Saved reports and search cache
* **GitHub Search API** — Public repository names, descriptions and topics
* **Recharts** — Dashboard charts
* **Node.js test runner & Supertest** — Unit and API tests

---

## ✨ Key Features

1. **Find similar projects**

   Search globally or add a country or region. Open the original repositories to see what their authors built.

2. **Understand the match**

   Compare highlighted keywords and see which terms the projects share with your idea.

3. **Explore improvements**

   Get rule-based suggestions before the repository list. For a food donation app, you might prioritize pickups by expiry time.

4. **Save and revisit reports**

   Save a report for seven days, reopen it from the dashboard, revise the idea or print the results. History belongs to the browser session that created it.

---

<a id="how-it-works"></a>

## 📸 How It Works

### 1. Describe the idea

A student wants to connect restaurants with nearby NGOs so volunteers can collect surplus food. They choose a global search and enable saving.

![Food redistribution idea with global search and saving enabled](docs/workflow-input.jpg)

### 2. Review the results

RelavanSee compared the idea with **10 public repositories**. The closest text match scored **30%**. The report suggests prioritizing urgent pickups and matching donations to NGO demand.

![Report showing the 30% top match, shared keywords and suggestions](docs/workflow-score.jpg)

> **How to read the score**  
> A 30% match measures overlap in wording. It does not mean the idea is 70% original. Two teams can describe the same solution in different words.

### 3. Reopen the saved report

Select **Smart Surplus Food Redistribution** under **Recent saved analyses** to revisit the report.

![Dashboard showing one saved analysis and its 30% top match](docs/workflow-dashboard.jpg)

[Desktop preview](docs/home-1366.jpg) · [Mobile preview](docs/home-390.jpg)

---

## ⚙️ Getting Started

Use **Node.js 24** and npm. The commands below work in Windows PowerShell.

### 1. Clone the repository

```powershell
git clone https://github.com/Athreyvarma/RelavanSee.git
cd RelavanSee
```

### 2. Install dependencies

```powershell
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Set `MONGODB_URI` in your local `.env` to enable history, dashboard statistics and caching. You can still analyze ideas without MongoDB. Keep credentials out of Git.

<details>
<summary>Environment variables and optional search providers</summary>

| Variable | Required | Purpose |
|---|---|---|
| `NODE_ENV` | Optional | `development` or `production` |
| `PORT` | Optional | HTTP port (defaults to `5500`) |
| `MONGODB_URI` | For saving and caching | MongoDB connection string for 7-day history and 24-hour search cache |
| `GITHUB_TOKEN` | Optional | Raises GitHub Search API rate limits |
| `SEARCH_PROVIDER` | Optional | `google`, `serper`, or `brave` to enable Devpost/Devfolio search |
| `SEARCH_API_KEY` | Optional | API key for the chosen `SEARCH_PROVIDER` |
| `SEARCH_ENGINE_ID` | Optional | Required only when `SEARCH_PROVIDER=google` |
| `MOCK_MODE` | Optional | `true` serves sample fixtures offline (default `false`; disabled in production) |
| `CORS_ORIGIN` | Optional | Comma-separated origins if serving frontend separately |
| `COOKIE_SECURE` | Optional | Overrides cookie `Secure` flag (defaults to `true` in production) |

See [.env.example](.env.example) for the full configuration.

</details>

### 3. Run the app

```powershell
npm run dev
```

Open [the React app](http://localhost:5173) and check [API health](http://localhost:5500/api/health). Look for `database: connected` before testing saved reports.

---

## 🧠 Architecture & Similarity Scoring

The React form sends an idea to Express. Middleware validates the request, controllers pass it to services that coordinate search and scoring, and repositories handle MongoDB reads and writes.

```mermaid
flowchart TD
  UI["React + Vite + Tailwind"] --> API["Express API + validation"]
  API --> CTRL["Controllers"]
  CTRL --> SVC["Services"]
  SVC --> ALGO["Algorithms (TF-IDF + Cosine)"]
  SVC --> PROV["Search providers"]
  SVC --> REPO["Repositories (Mongoose)"]
  REPO --> DB[("MongoDB Atlas")]
```

**TF-IDF** gives more weight to distinctive words. **Cosine similarity** compares the weighted terms in your description with each repository’s public metadata. Regional keywords help group results without changing the score.

<details>
<summary>Scoring steps and score bands</summary>

1. Lowercase text, remove punctuation, tokenize, and drop English stopwords and generic filler terms (`app`, `mobile`, `connect`, `system`, etc.).
2. Rank remaining domain keywords by frequency and term specificity. Build up to 2 focused queries per provider.
3. Combine the user's description and each retrieved project's name, description, and topics into a corpus.
4. Compute normalized Term Frequency (TF), smoothed Inverse Document Frequency (IDF), and dense TF-IDF vectors.
5. Calculate cosine similarity using `(A · B) / (||A|| × ||B||)` and clamp to `0–100%`.
6. Classify the highest retrieved score into a heuristic band (`0–29` low, `30–59` moderate, `60–79` high, `80–100` very high).

</details>

<details>
<summary>Project structure and API endpoints</summary>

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

- `GET /api/health`
- `POST /api/check-idea`
- `POST /api/history`
- `GET /api/history`
- `GET /api/history/:id`
- `DELETE /api/history/:id`
- `GET /api/dashboard/stats`

</details>

[Architecture guide](docs/ARCHITECTURE.md) · [API reference](docs/API.md)

---

## 🧪 Testing

```powershell
npm test
```

**23 tests passed** in the release check. The suite covers scoring, input validation, provider errors, session isolation and dashboard totals. Live checks also covered saving, reopening and deleting a report.

[Testing guide](docs/TESTING.md)

---

## 🤖 AI Development Experience

I used the **Code0 VS Code extension** for three development activities.

1. **Dependency audit**

   Code0 traced two critical findings to the MongoDB driver. I upgraded Mongoose to 9.13.6 manually, confirmed driver 7.9.1 with `npm ls`, and reran the audit, tests and build. The audit cleared and all 20 existing tests passed.

2. **Request flow and database connection**

   Code0 mapped the path from the React form to Express and MongoDB. I checked the health endpoint before and after connecting Atlas and confirmed that history became available.

3. **Dashboard and performance review**

   Code0 suggested fixing dashboard totals, validating provider URLs and loading secondary pages on demand. ChatGPT implemented the changes and ran the expanded checks. All 23 tests passed, and the initial JavaScript bundle dropped from 800 KB to 293 KB before compression.

Antigravity helped organize the application into layers and write tests. ChatGPT also helped with the prototype and release review.

[Detailed Code0 activity log](docs/CODE0_USAGE.md)

---

## 🚢 Build & Deployment

```powershell
npm run build
npm start
```

Open [localhost:5500](http://localhost:5500). Express serves both the React build and the API.

| Render setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Environment | `NODE_ENV=production` and a private `MONGODB_URI` |
| Health check | `/api/health` |

---

## 📌 Known Limitations

* The live demo searches GitHub. Private projects and unindexed work are outside its coverage.
* Search results can change as repositories are updated. GitHub rate limits can interrupt searches.
* Regional matches rely on keywords. They do not verify a project's location.
* MongoDB removes expired records asynchronously.
