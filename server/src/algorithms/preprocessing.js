import { STOPWORDS, LOW_INFO_TOKENS } from "../constants/stopwords.js";

/**
 * Normalize text safely: lowercase, strip punctuation/symbols, collapse spaces.
 * Non-string inputs return an empty string instead of "null" or "undefined".
 */
export function normalizeText(text) {
  if (typeof text !== "string") return "";
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(text) {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  return normalized.split(" ").filter(Boolean);
}

export function removeStopwords(tokens, { minLength = 3 } = {}) {
  if (!Array.isArray(tokens)) return [];
  return tokens.filter(
    (token) =>
      typeof token === "string" &&
      token.length >= minLength &&
      !STOPWORDS.has(token) &&
      !/^\d+$/.test(token),
  );
}

export function preprocessText(text, options) {
  return removeStopwords(tokenize(text), options);
}

/**
 * Checks whether a description contains meaningful domain words rather than
 * repeated characters or placeholder words like "test test test".
 */
export function hasMeaningfulContent(text, minDistinct = 2) {
  const meaningful = preprocessText(text).filter(
    (token) => !LOW_INFO_TOKENS.has(token),
  );
  return new Set(meaningful).size >= minDistinct;
}
