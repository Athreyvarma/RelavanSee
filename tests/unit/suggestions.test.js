import test from "node:test";
import assert from "node:assert/strict";
import { createRuleBasedSuggestionProvider } from "../../server/src/modules/analysis/suggestionEngine.js";

test("generates contextual deterministic suggestions for food donation and education", async () => {
  const provider = createRuleBasedSuggestionProvider();

  const foodSuggestions = await provider.generate({
    description: "restaurants donate leftover food to NGOs",
    category: "Social Impact",
    keywords: ["restaurants", "leftover", "food", "ngos"],
    matches: [{ shared: ["food", "donation"] }],
    scope: "regional",
    region: "Visakhapatnam",
  });
  assert.ok(foodSuggestions.length >= 3);
  assert.ok(foodSuggestions.some((s) => /expiry/i.test(s.title)));
  assert.ok(foodSuggestions.some((s) => /visakhapatnam/i.test(s.title)));

  const eduSuggestions = await provider.generate({
    description: "adaptive quiz planner for college students",
    category: "Education",
    keywords: ["adaptive", "quiz", "college", "students"],
    matches: [],
  });
  assert.ok(eduSuggestions.some((s) => /adaptive/i.test(s.title)));
  assert.ok(eduSuggestions.some((s) => /offline/i.test(s.title)));
});
