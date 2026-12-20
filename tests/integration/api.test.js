import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../../server/src/app.js";
import { createSearchOrchestrator } from "../../server/src/integrations/search/searchOrchestrator.js";

const SAMPLE_PROJECTS = [
  {
    name: "example/food-donation",
    description: "restaurants donate leftover food to shelters",
    url: "https://github.com/example/food-donation",
    canonicalUrl: "https://github.com/example/food-donation",
    source: "github",
    language: "JavaScript",
    stars: 24,
    topics: ["food", "donation"],
    updatedAt: "2026-08-01T00:00:00Z",
  },
];

function makeMemoryHistoryRepo() {
  const rows = [];
  let seq = 1;

  return {
    rows,
    async create(owner, data) {
      const id = String(seq++).padStart(24, "0");
      const doc = {
        ...data,
        id,
        _id: id,
        owner,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      rows.push(doc);
      const { owner: _hidden, ...publicDoc } = doc;
      return { report: publicDoc, duplicate: false };
    },
    async findByOwner(owner, { q = "", category = "", sort = "newest" } = {}) {
      let filtered = rows.filter((r) => r.owner === owner);
      if (category && category !== "All") {
        filtered = filtered.filter((r) => r.category === category);
      }
      if (q) {
        const needle = q.toLowerCase();
        filtered = filtered.filter((r) =>
          `${r.title} ${r.description}`.toLowerCase().includes(needle),
        );
      }
      if (sort === "score") {
        filtered.sort((a, b) => (b.highestScore || 0) - (a.highestScore || 0));
      } else if (sort === "oldest") {
        filtered.sort((a, b) => a.createdAt - b.createdAt);
      } else {
        filtered.sort((a, b) => b.createdAt - a.createdAt);
      }
      return filtered.map(({ owner: _hidden, ...publicDoc }) => publicDoc);
    },
    async findByIdAndOwner(id, owner) {
      const found = rows.find((r) => r.id === id && r.owner === owner);
      if (!found) return null;
      const { owner: _hidden, ...publicDoc } = found;
      return publicDoc;
    },
    async deleteByIdAndOwner(id, owner) {
      const index = rows.findIndex((r) => r.id === id && r.owner === owner);
      if (index === -1) return false;
      rows.splice(index, 1);
      return true;
    },
    async getDashboardStats(owner) {
      const mine = rows.filter((r) => r.owner === owner);
      const total = mine.length;
      const avg = total
        ? Math.round(mine.reduce((sum, r) => sum + (r.highestScore || 0), 0) / total)
        : 0;
      return {
        totalAnalyses: total,
        averageHighestScore: avg,
        recentAnalyses: mine.slice(0, 5),
        categoryDistribution: [],
        activityOverTime: [],
      };
    },
  };
}

function makeOrchestrator(resultProjects = SAMPLE_PROJECTS, shouldFail = false) {
  return createSearchOrchestrator({
    providers: [
      {
        name: "github",
        enabled: true,
        search: async () => {
          if (shouldFail) throw new Error("Provider offline");
          return resultProjects;
        },
      },
    ],
  });
}

const VALID_IDEA = "restaurants donate leftover food to shelters";

test("health endpoint reports status separately and sets security headers", async () => {
  const app = createApp({
    searchOrchestrator: makeOrchestrator(),
    isDatabaseConnected: () => false,
    enableRateLimit: false,
  });

  const res = await request(app).get("/api/health").expect(200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.app, "RelavanSee");
  assert.equal(res.body.data.database, "disconnected");
  assert.equal(res.body.data.mockMode, false);
  assert.ok(res.headers["x-content-type-options"]);

  const missing = await request(app).get("/api/does-not-exist").expect(404);
  assert.equal(missing.body.success, false);
  assert.equal(missing.body.error.code, "NOT_FOUND");
});

test("serves React SPA index.html for nested client-side routes", async () => {
  const app = createApp({
    distDir: fileURLToPath(new URL("../../client/", import.meta.url)),
    searchOrchestrator: makeOrchestrator(),
    enableRateLimit: false,
  });

  const res = await request(app).get("/history/sample-id").expect(200);
  assert.match(res.headers["content-type"], /text\/html/);
  assert.match(res.text, /id="root"/);
});

test("POST /api/check-idea validates input, separates empty results from provider failure", async () => {
  const badApp = createApp({
    searchOrchestrator: makeOrchestrator(),
    enableRateLimit: false,
  });
  const invalid = await request(badApp)
    .post("/api/check-idea")
    .send({ description: "short" })
    .expect(400);
  assert.equal(invalid.body.success, false);
  assert.equal(invalid.body.error.code, "VALIDATION_ERROR");

  const emptyApp = createApp({
    searchOrchestrator: makeOrchestrator([]),
    enableRateLimit: false,
  });
  const emptyRes = await request(emptyApp)
    .post("/api/check-idea")
    .send({ description: VALID_IDEA })
    .expect(200);
  assert.equal(emptyRes.body.success, true);
  assert.deepEqual(emptyRes.body.data.matches, []);
  assert.equal(emptyRes.body.data.similarityBand, "none");

  const failingApp = createApp({
    searchOrchestrator: makeOrchestrator([], true),
    enableRateLimit: false,
  });
  const failRes = await request(failingApp)
    .post("/api/check-idea")
    .send({ description: VALID_IDEA })
    .expect(503);
  assert.equal(failRes.body.success, false);
  assert.equal(failRes.body.error.code, "SERVICE_UNAVAILABLE");
});

test("works without database and clearly reports failed/unavailable save", async () => {
  const app = createApp({
    searchOrchestrator: makeOrchestrator(),
    isDatabaseConnected: () => false,
    enableRateLimit: false,
  });

  await request(app).get("/api/history").expect(503);
  await request(app).get("/api/dashboard/stats").expect(503);

  const res = await request(app)
    .post("/api/check-idea")
    .send({ description: VALID_IDEA, save: true })
    .expect(200);
  assert.equal(res.body.data.saved, false);
  assert.equal(res.body.data.saveStatus, "database_unavailable");
  assert.ok(res.body.data.matches.length === 1);
  assert.equal(res.headers["set-cookie"], undefined);
});

test("save failure after successful search preserves matches and sets no cookie", async (t) => {
  const warnings = t.mock.method(console, "warn", () => {});
  const brokenRepo = {
    create: async () => {
      throw new Error("DB write error");
    },
  };
  const app = createApp({
    searchOrchestrator: makeOrchestrator(),
    historyRepository: brokenRepo,
    isDatabaseConnected: () => true,
    enableRateLimit: false,
  });

  const res = await request(app)
    .post("/api/check-idea")
    .send({ description: VALID_IDEA, save: true })
    .expect(200);
  assert.equal(res.body.data.saved, false);
  assert.equal(res.body.data.saveStatus, "save_failed");
  const logged = JSON.parse(warnings.mock.calls[0].arguments[0]);
  assert.equal(logged.meta.code, "REPORT_SAVE_FAILED");
  assert.ok(!JSON.stringify(logged).includes("DB write error"));
  assert.ok(!JSON.stringify(logged).includes(VALID_IDEA));
  assert.equal(res.body.data.matches.length, 1);
  assert.equal(res.headers["set-cookie"], undefined);
});

test("enforces strict session ownership across history and dashboard routes", async () => {
  const repo = makeMemoryHistoryRepo();
  const app = createApp({
    searchOrchestrator: makeOrchestrator(),
    historyRepository: repo,
    isDatabaseConnected: () => true,
    enableRateLimit: false,
  });

  const ownerAgent = request.agent(app);
  const otherAgent = request.agent(app);

  // Without save=true nothing is persisted
  await ownerAgent
    .post("/api/check-idea")
    .send({ description: VALID_IDEA })
    .expect(200);
  assert.equal(repo.rows.length, 0);

  // Save report via analysis
  const savedRes = await ownerAgent
    .post("/api/check-idea")
    .send({ title: "Food Share", description: VALID_IDEA, category: "Social Impact", save: true })
    .expect(200);
  assert.equal(savedRes.body.data.saved, true);
  const reportId = savedRes.body.data.id;
  assert.ok(reportId);

  // Owner can list, fetch, and view stats
  const listOwner = await ownerAgent.get("/api/history").expect(200);
  assert.equal(listOwner.body.data.reports.length, 1);
  assert.equal(listOwner.body.data.reports[0].owner, undefined);

  await ownerAgent.get(`/api/history/${reportId}`).expect(200);

  const statsOwner = await ownerAgent.get("/api/dashboard/stats").expect(200);
  assert.equal(statsOwner.body.data.totalAnalyses, 1);

  // Different session cannot see, open, or delete owner's report
  const listOther = await otherAgent.get("/api/history").expect(200);
  assert.deepEqual(listOther.body.data.reports, []);

  await otherAgent.get(`/api/history/${reportId}`).expect(404);
  await otherAgent.delete(`/api/history/${reportId}`).expect(404);

  const statsOther = await otherAgent.get("/api/dashboard/stats").expect(200);
  assert.equal(statsOther.body.data.totalAnalyses, 0);

  // Invalid ObjectId returns 400
  await ownerAgent.get("/api/history/not-an-object-id").expect(400);

  // Owner can delete their own report
  await ownerAgent.delete(`/api/history/${reportId}`).expect(200);
  const afterDelete = await ownerAgent.get("/api/history").expect(200);
  assert.equal(afterDelete.body.data.reports.length, 0);
});
