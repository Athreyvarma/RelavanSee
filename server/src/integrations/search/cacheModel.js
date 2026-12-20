import mongoose from "mongoose";

const cachedItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, default: "" },
    url: { type: String, required: true },
    canonicalUrl: { type: String, required: true },
    source: { type: String, required: true },
    language: { type: String, default: "" },
    stars: { type: Number, default: null },
    topics: { type: [String], default: [] },
    updatedAt: { type: String, default: "" },
  },
  { _id: false },
);

const searchCacheSchema = new mongoose.Schema(
  {
    cacheKey: { type: String, required: true, unique: true, index: true },
    provider: { type: String, required: true },
    scope: { type: String, default: "global" },
    region: { type: String, default: "" },
    query: { type: String, required: true },
    // Only public search metadata is cached; private idea descriptions are never stored here.
    results: { type: [cachedItemSchema], default: [] },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
  },
  { timestamps: true },
);

export const SearchCacheModel =
  mongoose.models.SearchCache || mongoose.model("SearchCache", searchCacheSchema);
