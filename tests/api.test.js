import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../server/app.js";
import { rank } from "../server/search.js";

const sample = [
  {
    name: "food donation",
    description: "",
    url: "https://github.com/example/food",
  },
];
const idea = "food donation";
const post = (app) => request(app).post("/api/check-idea");
test("ranks an exact match above unrelated words", () => {
  const result = rank(idea, [
    { name: "car booking", description: "" },
    ...sample,
  ]);
  assert.deepEqual(
    result.map((x) => x.score),
    [100, 0],
  );
});
test("rejects invalid ideas", async () => {
  for (const value of [null, {}, "short", "the the the the", "a".repeat(501)])
    await post(createApp()).send({ idea: value }).expect(400);
});
test("separates provider failure and empty results", async () => {
  await post(
    createApp(async () => {
      throw Error();
    }),
  )
    .send({ idea })
    .expect(503);
  const res = await post(createApp(async () => []))
    .send({ idea })
    .expect(200);
  assert.deepEqual(res.body.matches, []);
});
test("works without database and reports unavailable history", async () => {
  const app = createApp(
    async () => sample,
    () => false,
  );
  await request(app).get("/api/history").expect(503);
  const res = await post(app).send({ idea, save: true }).expect(200);
  assert.equal(res.body.saved, false);
  assert.equal(res.body.matches[0].score, 100);
});
test("saves only on request and isolates browser history using a test store", async () => {
  let saved;
  const db = {
    create: async (row) => {
      saved = row;
    },
    find: ({ owner }) => {
      assert.equal(owner, saved.owner);
      return {
        sort: () => ({
          limit: () => ({ lean: async () => [{ idea: saved.idea }] }),
        }),
      };
    },
  };
  const app = createApp(
    async () => sample,
    () => true,
    db,
  );
  const agent = request.agent(app);
  await agent.post("/api/check-idea").send({ idea }).expect(200);
  assert.equal(saved, undefined);
  await agent.post("/api/check-idea").send({ idea, save: true }).expect(200);
  await agent.get("/api/history").expect(200, [{ idea }]);
  await request(app).get("/api/history").expect(200, []);
});
test("health and API fallback", async () => {
  await request(createApp()).get("/api/health").expect(200);
  await request(createApp()).get("/api/unknown").expect(404);
});
