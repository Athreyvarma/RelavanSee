import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizeText,
  tokenize,
  removeStopwords,
  preprocessText,
  hasMeaningfulContent,
} from "../../server/src/algorithms/preprocessing.js";
import {
  extractKeywords,
  buildSearchQueries,
} from "../../server/src/algorithms/keywordExtraction.js";
import {
  computeTermFrequency,
  computeInverseDocumentFrequency,
  computeTfIdfVectors,
} from "../../server/src/algorithms/tfidf.js";
import {
  cosineSimilarity,
  similarityToPercent,
} from "../../server/src/algorithms/cosineSimilarity.js";
import { rankProjects } from "../../server/src/algorithms/ranking.js";

test("preprocessing normalizes safely and ignores non-string values", () => {
  assert.equal(normalizeText(null), "");
  assert.equal(normalizeText(undefined), "");
  assert.equal(normalizeText("Hello, Food-Donation!! 2026"), "hello food donation 2026");
  assert.deepEqual(tokenize("AI & ML."), ["ai", "ml"]);
  assert.deepEqual(removeStopwords(["the", "food", "123", "donation", "app"]), [
    "food",
    "donation",
  ]);
  assert.deepEqual(preprocessText("Mobile app for food donation"), [
    "food",
    "donation",
  ]);
  assert.equal(hasMeaningfulContent("test test test"), false);
  assert.equal(hasMeaningfulContent("food donation network"), true);
});

test("keyword extraction prioritizes domain terms over filler words", () => {
  const idea =
    "mobile application that connects restaurants with NGOs to distribute leftover food";
  const keywords = extractKeywords(idea);
  assert.ok(!keywords.includes("mobile"));
  assert.ok(!keywords.includes("application"));
  assert.ok(!keywords.includes("connects"));
  assert.ok(keywords.includes("restaurants"));
  assert.ok(keywords.includes("ngos"));
  assert.ok(keywords.includes("food"));
  assert.ok(keywords.includes("leftover"));

  const queries = buildSearchQueries(keywords, { maxQueries: 2 });
  assert.equal(queries.length, 2);
  assert.ok(queries[0].split(" ").length <= 3);
});

test("tfidf and cosine similarity handle identical, unrelated, repeated, and empty vectors", () => {
  const tfEmpty = computeTermFrequency([]);
  assert.equal(tfEmpty.size, 0);

  const idf = computeInverseDocumentFrequency([["food"], ["car"]], ["food", "car"]);
  assert.ok(idf.get("food") > 1);

  const { vectors } = computeTfIdfVectors([
    ["food", "donation"],
    ["food", "donation"],
    ["rocket", "launch"],
    [],
  ]);
  assert.equal(similarityToPercent(cosineSimilarity(vectors[0], vectors[1])), 100);
  assert.equal(similarityToPercent(cosineSimilarity(vectors[0], vectors[2])), 0);
  assert.equal(similarityToPercent(cosineSimilarity(vectors[0], vectors[3])), 0);
  assert.equal(cosineSimilarity([], []), 0);
  assert.equal(cosineSimilarity([0, 0], [0, 0]), 0);
  assert.equal(similarityToPercent(1.4), 100);
  assert.equal(similarityToPercent(-0.2), 0);
});

test("ranking handles missing descriptions without injecting 'null' and separates regional relevance", () => {
  const result = rankProjects(
    "food donation restaurants shelters",
    [
      { name: "car booking", description: null, url: "https://github.com/a/car" },
      {
        name: "food donation",
        description: "restaurants shelters surplus food",
        url: "https://github.com/a/food",
      },
      {
        name: "vizag volunteers",
        description: "Visakhapatnam community helper",
        url: "https://github.com/a/vizag",
      },
    ],
    { scope: "regional", region: "Visakhapatnam" },
  );

  // Regional keyword match appears first in regional view, while its textual score stays genuine (0%).
  assert.equal(result.matches[0].name, "vizag volunteers");
  assert.equal(result.matches[0].regionMatch, true);
  assert.equal(result.matches[0].score, 0);
  assert.equal(result.matches[0].scopeLabel, "regional_keyword_match");

  // Wider match still ranks ahead of unrelated car booking and retains the highest textual score.
  assert.equal(result.matches[1].name, "food donation");
  assert.equal(result.matches[1].scopeLabel, "wider_search");
  assert.equal(result.highestScore, result.matches[1].score);
  assert.ok(result.highestScore > 80);

  // Verify null description never turns into a matched "null" term.
  assert.ok(!result.matches[2].shared.includes("null"));
  assert.equal(result.matches[2].score, 0);
});

test("ranking returns clean empty state when no projects retrieved", () => {
  const result = rankProjects("food donation app", []);
  assert.deepEqual(result.matches, []);
  assert.equal(result.highestScore, 0);
  assert.equal(result.similarityBand.key, "none");
});
