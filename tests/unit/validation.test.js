import test from "node:test";
import assert from "node:assert/strict";
import { validateAnalyzeIdeaBody } from "../../server/src/modules/analysis/validator.js";

test("rejects invalid, whitespace, short, too-long, and meaningless descriptions", () => {
  const invalidCases = [
    null,
    [],
    {},
    { description: 12345 },
    { description: "          " },
    { description: "short" },
    { description: "the and for from with that" },
    { description: "test test demo sample example" },
    { description: "a".repeat(1001) },
    { description: "food donation restaurants", category: "Unknown Category" },
    { description: "food donation restaurants", scope: "planet" },
    { description: "food donation restaurants", scope: "regional", region: "" },
  ];

  for (const payload of invalidCases) {
    const res = validateAnalyzeIdeaBody(payload);
    assert.equal(res.ok, false, `Expected failure for ${JSON.stringify(payload)}`);
  }
});

test("accepts valid description and legacy idea field with defaults", () => {
  const canonical = validateAnalyzeIdeaBody({
    title: "Food Bridge",
    description: "Connect restaurants with NGOs to distribute leftover food",
    category: "Social Impact",
    scope: "regional",
    region: "Visakhapatnam, India",
    save: true,
  });
  assert.equal(canonical.ok, true);
  assert.equal(canonical.value.scope, "regional");
  assert.equal(canonical.value.region, "Visakhapatnam, India");
  assert.equal(canonical.value.save, true);

  const legacy = validateAnalyzeIdeaBody({
    idea: "food donation app for students",
  });
  assert.equal(legacy.ok, true);
  assert.equal(legacy.value.description, "food donation app for students");
  assert.equal(legacy.value.scope, "global");
  assert.equal(legacy.value.region, "");
});
