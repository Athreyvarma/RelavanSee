# RelavanSee API Reference

All API routes are mounted under `/api` and return JSON.

## Standard Response Envelopes

**Success:**
```json
{
  "success": true,
  "data": {},
  "message": "..."
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "..."
  }
}
```

## Endpoints

### `GET /api/health`
Reports application liveness, MongoDB connectivity, mock mode flag (boolean only), and active provider names. No secrets are returned.
- **200 OK**

### `POST /api/check-idea`
Runs keyword extraction, search discovery (local-first when scoped), TF-IDF cosine similarity ranking, rule-based differentiation suggestions, and optional 7-day history persistence.

**Request Body:**
```json
{
  "title": "Surplus Food Bridge",
  "description": "Mobile application connecting restaurants with NGOs to distribute leftover food before expiry.",
  "category": "Social Impact",
  "scope": "regional",
  "region": "Visakhapatnam, India",
  "save": false
}
```
*(Also accepts legacy `idea` in place of `description` for backward compatibility.)*

**Status Codes:** `200`, `400` (`VALIDATION_ERROR`), `429` (`RATE_LIMITED`), `502` (`BAD_UPSTREAM_RESPONSE`), `503` (`SERVICE_UNAVAILABLE`)

### `POST /api/history`
Saves an analyzed report for the current anonymous session (sets an HttpOnly `history` cookie if not already present). Prevents accidental duplicate saves within 2 minutes.
- **201 Created** (or **200 OK** when deduplicated), `400`, `429`, `503`

### `GET /api/history`
Lists reports owned by the current browser session.
- **Query Params:** `q` (search text), `category` (category filter or `All`), `sort` (`newest` | `oldest` | `score`)
- **200 OK**, `503`

### `GET /api/history/:id`
Returns a single report strictly owned by the current session.
- **200 OK**, `400` (invalid ObjectId), `404` (not found / wrong session), `503`

### `DELETE /api/history/:id`
Deletes a report strictly owned by the current session.
- **200 OK**, `400`, `404`, `503`

### `GET /api/dashboard/stats`
Computes real summary metrics solely from the current session's saved reports (`totalAnalyses`, `averageHighestScore`, `recentAnalyses`, `categoryDistribution`, `activityOverTime`).
- **200 OK**, `503`

### Unknown `/api/*`
Always returns **404** JSON (`{ "success": false, "error": { "code": "NOT_FOUND", "message": "..." } }`), never swallowed by the SPA fallback.
