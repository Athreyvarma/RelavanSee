import mongoose from "mongoose";
import { CATEGORIES, SEARCH_SCOPES } from "../../constants/categories.js";
import { LIMITS } from "../../constants/limits.js";

const matchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    url: { type: String, required: true },
    canonicalUrl: { type: String, default: "" },
    source: { type: String, default: "github" },
    language: { type: String, default: "" },
    stars: { type: Number, default: null },
    topics: { type: [String], default: [] },
    updatedAt: { type: String, default: "" },
    score: { type: Number, default: 0, min: 0, max: 100 },
    similarityBand: { type: String, default: "low" },
    shared: { type: [String], default: [] },
    unmatched: { type: [String], default: [] },
    regionMatch: { type: Boolean, default: false },
    scopeLabel: { type: String, default: "global" },
    regionalRelevanceNote: { type: String, default: "" },
  },
  { _id: false },
);

const suggestionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    dimension: { type: String, default: "Differentiation" },
    rationale: { type: String, required: true },
    action: { type: String, required: true },
  },
  { _id: false },
);

const sourceCoverageSchema = new mongoose.Schema(
  {
    requestedProviders: { type: [String], default: [] },
    succeededProviders: { type: [String], default: [] },
    failedProviders: {
      type: [
        new mongoose.Schema(
          {
            provider: { type: String, required: true },
            reason: { type: String, default: "" },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    totalRetrieved: { type: Number, default: 0 },
    totalAnalyzed: { type: Number, default: 0 },
    cacheHits: { type: Number, default: 0 },
    isMockData: { type: Boolean, default: false },
    hackathonEnabled: { type: Boolean, default: false },
    scope: { type: String, default: "global" },
    region: { type: String, default: "" },
    scopeBehavior: { type: String, default: "global_search" },
    regionalCount: { type: Number, default: 0 },
    widerCount: { type: Number, default: 0 },
  },
  { _id: false },
);

const reportSchema = new mongoose.Schema(
  {
    owner: { type: String, required: true, index: true },
    title: { type: String, default: "", maxlength: LIMITS.MAX_TITLE_LENGTH },
    // "idea" is retained for backward compatibility with existing MongoDB documents.
    idea: { type: String, default: "", maxlength: LIMITS.MAX_DESCRIPTION_LENGTH },
    description: {
      type: String,
      default: "",
      maxlength: LIMITS.MAX_DESCRIPTION_LENGTH,
    },
    category: { type: String, enum: CATEGORIES, default: "Other" },
    scope: { type: String, enum: SEARCH_SCOPES, default: "global" },
    region: { type: String, default: "", maxlength: LIMITS.MAX_REGION_LENGTH },
    keywords: { type: [String], default: [] },
    highestScore: { type: Number, default: 0, min: 0, max: 100 },
    similarityBand: { type: String, default: "none" },
    matches: { type: [matchSchema], default: [] },
    suggestions: { type: [suggestionSchema], default: [] },
    sourceCoverage: { type: sourceCoverageSchema, default: () => ({}) },
    searchProviders: { type: [String], default: ["github"] },
    fingerprint: { type: String, default: "" },
    analysisTimestamp: { type: Date, default: Date.now },
    expiresAt: {
      type: Date,
      default: () =>
        new Date(
          Date.now() + LIMITS.HISTORY_RETENTION_DAYS * 24 * 60 * 60 * 1000,
        ),
    },
  },
  { timestamps: true },
);

reportSchema.index({ owner: 1, createdAt: -1 });
reportSchema.index({ owner: 1, category: 1 });
reportSchema.index({ owner: 1, fingerprint: 1, createdAt: -1 });
reportSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ReportModel =
  mongoose.models.Report || mongoose.model("Report", reportSchema);
