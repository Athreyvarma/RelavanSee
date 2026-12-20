import test from "node:test";
import assert from "node:assert/strict";
import { aggregate } from "mingo";
import { createHistoryRepository } from "../../server/src/modules/history/repository.js";

// Run the actual aggregation pipeline against isolated, in-memory documents.
function repository(rows) {
  return createHistoryRepository({ model: { aggregate: pipeline => aggregate(rows, pipeline) } });
}

test("dashboard includes more than 200 active reports and limits only recent reports", async () => {
  const now = Date.now();
  const rows = Array.from({length: 205}, (_, i) => ({
    _id: String(i), owner: "one", createdAt: new Date(now - i * 1000),
    expiresAt: new Date(now + 86400000), highestScore: i < 200 ? 0 : 100,
    category: i < 200 ? "Education" : "Other",
  }));
  rows.push({...rows[0], owner: "two"}, {...rows[0], expiresAt: new Date(now - 1000)});
  const stats = await repository(rows).getDashboardStats("one");
  assert.equal(stats.totalAnalyses, 205);
  assert.equal(stats.averageHighestScore, 2);
  assert.deepEqual(stats.recentAnalyses.map(r => r.id), ["0","1","2","3","4"]);
  assert.deepEqual(stats.categoryDistribution.map(c => c.count), [200,5]);
  assert.equal(stats.activityOverTime.reduce((n,d) => n+d.count, 0), 205);
});

test("empty dashboard and legacy report cutoff", async () => {
  const legacy = {owner:"one", idea:"old", matches:[{score:42}], createdAt:new Date()};
  const db = repository([legacy, {...legacy, createdAt:new Date(0)}]);
  assert.equal((await db.getDashboardStats("two")).totalAnalyses, 0);
  const stats = await db.getDashboardStats("one");
  assert.equal(stats.totalAnalyses, 1);
  assert.equal(stats.averageHighestScore, 42);
});
