import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { classifySimilarityBand } from "../../constants/categories.js";
import { LIMITS } from "../../constants/limits.js";
import { ReportModel } from "./model.js";

const PUBLIC_PROJECTION = { owner: 0, __v: 0, fingerprint: 0 };

function computeFingerprint({ title = "", description = "", category = "Other", scope = "global", region = "" }) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        title: title.trim().toLowerCase(),
        description: description.trim().toLowerCase(),
        category,
        scope,
        region: region.trim().toLowerCase(),
      }),
    )
    .digest("hex");
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Normalize legacy documents (which only stored `idea` and flat `matches`)
 * into the current report shape so older MongoDB records stay readable.
 */
export function normalizeReportDocument(doc) {
  if (!doc) return null;
  const description = doc.description || doc.idea || "";
  const matches = Array.isArray(doc.matches) ? doc.matches : [];
  const computedHighest = matches.reduce(
    (max, item) => Math.max(max, Number(item?.score) || 0),
    0,
  );
  const highestScore =
    typeof doc.highestScore === "number" ? doc.highestScore : computedHighest;
  const bandKey =
    doc.similarityBand ||
    (matches.length === 0 ? "none" : classifySimilarityBand(highestScore).key);

  return {
    id: String(doc._id || doc.id || ""),
    _id: String(doc._id || doc.id || ""),
    title: doc.title || "",
    description,
    idea: description,
    category: doc.category || "Other",
    scope: doc.scope || "global",
    region: doc.region || "",
    keywords: Array.isArray(doc.keywords) ? doc.keywords : [],
    highestScore,
    similarityBand: bandKey,
    similarityBandLabel: classifySimilarityBand(
      matches.length === 0 ? -1 : highestScore,
    ).label,
    matches: matches.map((item) => ({
      name: item.name || "",
      description: item.description || "",
      url: item.url || "",
      canonicalUrl: item.canonicalUrl || "",
      source: item.source || "github",
      language: item.language || "",
      stars: typeof item.stars === "number" ? item.stars : null,
      topics: Array.isArray(item.topics) ? item.topics : [],
      updatedAt: item.updatedAt || "",
      score: typeof item.score === "number" ? item.score : 0,
      similarityBand: item.similarityBand || classifySimilarityBand(item.score || 0).key,
      shared: Array.isArray(item.shared) ? item.shared : [],
      unmatched: Array.isArray(item.unmatched) ? item.unmatched : [],
      regionMatch: Boolean(item.regionMatch),
      scopeLabel: item.scopeLabel || "global",
      regionalRelevanceNote: item.regionalRelevanceNote || "",
    })),
    suggestions: Array.isArray(doc.suggestions) ? doc.suggestions : [],
    sourceCoverage: doc.sourceCoverage || {
      requestedProviders: doc.searchProviders || ["github"],
      succeededProviders: doc.searchProviders || ["github"],
      failedProviders: [],
      totalRetrieved: matches.length,
      totalAnalyzed: matches.length,
      cacheHits: 0,
      isMockData: false,
      hackathonEnabled: false,
      scope: doc.scope || "global",
      region: doc.region || "",
      scopeBehavior: doc.scope === "global" || !doc.scope ? "global_search" : "keyword_regional_then_wider",
      regionalCount: matches.filter((m) => m.regionMatch).length,
      widerCount: matches.filter((m) => !m.regionMatch).length,
    },
    searchProviders: Array.isArray(doc.searchProviders) ? doc.searchProviders : ["github"],
    analysisTimestamp: doc.analysisTimestamp || doc.createdAt || new Date(),
    expiresAt: doc.expiresAt || null,
    createdAt: doc.createdAt || null,
    updatedAt: doc.updatedAt || null,
  };
}

export function isValidObjectId(id) {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}

// TTL cleanup is asynchronous. Exclude expired records on reads as well.
function activeReports(owner) {
  const now = new Date();
  const cutoff = new Date(now.getTime() - LIMITS.HISTORY_RETENTION_DAYS * 86400000);
  return { owner, $or: [
    { expiresAt: { $gt: now } },
    { expiresAt: null, createdAt: { $gt: cutoff } },
  ] };
}

export function createHistoryRepository({ model = ReportModel } = {}) {
  return {
    async create(owner, reportData) {
      const description = reportData.description || reportData.idea || "";
      const fingerprint = computeFingerprint({
        title: reportData.title,
        description,
        category: reportData.category,
        scope: reportData.scope,
        region: reportData.region,
      });

      // Prevent accidental duplicate saves submitted within 2 minutes.
      const duplicateCutoff = new Date(Date.now() - 2 * 60 * 1000);
      const existing = await model
        .findOne(
          {
            owner,
            fingerprint,
            createdAt: { $gte: duplicateCutoff },
          },
          PUBLIC_PROJECTION,
        )
        .lean();

      if (existing) {
        return { report: normalizeReportDocument(existing), duplicate: true };
      }

      const expiresAt = new Date(
        Date.now() + LIMITS.HISTORY_RETENTION_DAYS * 24 * 60 * 60 * 1000,
      );

      const created = await model.create({
        owner,
        title: reportData.title || "",
        idea: description,
        description,
        category: reportData.category || "Other",
        scope: reportData.scope || "global",
        region: reportData.region || "",
        keywords: reportData.keywords || [],
        highestScore: reportData.highestScore || 0,
        similarityBand: reportData.similarityBand || "none",
        matches: reportData.matches || [],
        suggestions: reportData.suggestions || [],
        sourceCoverage: reportData.sourceCoverage || {},
        searchProviders:
          reportData.searchProviders ||
          reportData.sourceCoverage?.succeededProviders || ["github"],
        fingerprint,
        analysisTimestamp: reportData.analysisTimestamp || new Date(),
        expiresAt,
      });

      const plain = typeof created.toObject === "function" ? created.toObject() : created;
      return { report: normalizeReportDocument(plain), duplicate: false };
    },

    async findByOwner(owner, { q = "", category = "", sort = "newest" } = {}) {
      const filter = { $and: [activeReports(owner)] };
      if (category && category !== "All") {
        filter.category = category;
      }
      if (q && q.trim()) {
        const regex = new RegExp(escapeRegex(q.trim()), "i");
        filter.$or = [{ title: regex }, { description: regex }, { idea: regex }, { keywords: regex }];
      }

      const sortSpec =
        sort === "oldest"
          ? { createdAt: 1 }
          : sort === "score"
            ? { highestScore: -1, createdAt: -1 }
            : { createdAt: -1 };

      const rows = await model
        .find(filter, PUBLIC_PROJECTION)
        .sort(sortSpec)
        .limit(LIMITS.HISTORY_MAX_ITEMS)
        .lean();

      return rows.map(normalizeReportDocument);
    },

    async findByIdAndOwner(id, owner) {
      if (!isValidObjectId(id)) return null;
      const doc = await model.findOne({ _id: id, ...activeReports(owner) }, PUBLIC_PROJECTION).lean();
      return normalizeReportDocument(doc);
    },

    async deleteByIdAndOwner(id, owner) {
      if (!isValidObjectId(id)) return false;
      const deleted = await model.findOneAndDelete({ _id: id, ...activeReports(owner) });
      return Boolean(deleted);
    },

    async getDashboardStats(owner) {
      const [stats] = await model.aggregate([
        { $match: activeReports(owner) },
        { $sort: { createdAt: -1, _id: -1 } },
        { $set: {
          highestScore: { $ifNull: ["$highestScore", { $max: "$matches.score" }, 0] },
          category: { $ifNull: ["$category", "Other"] },
        } },
        { $facet: {
          totals: [{ $group: { _id: null, count: { $sum: 1 }, average: { $avg: "$highestScore" } } }],
          categories: [
            { $group: { _id: "$category", count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
          ],
          days: [
            { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "+00:00" } }, count: { $sum: 1 } } },
            { $sort: { _id: 1 } },
          ],
          recent: [{ $limit: 5 }, { $project: { ...PUBLIC_PROJECTION, suggestions: 0, sourceCoverage: 0 } }],
        } },
      ]);
      const totalAnalyses = stats.totals[0]?.count ?? 0;
      const averageHighestScore = Math.round(stats.totals[0]?.average ?? 0);
      const categoryDistribution = stats.categories.map(({ _id, count }) => ({ category: _id, count }));
      const activityOverTime = stats.days.map(({ _id, count }) => ({ date: _id, count }));
      const recentAnalyses = stats.recent.map(normalizeReportDocument).map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        category: r.category,
        scope: r.scope,
        region: r.region,
        highestScore: r.highestScore,
        similarityBand: r.similarityBand,
        matchCount: r.matches.length,
        createdAt: r.createdAt,
      }));

      return {
        totalAnalyses,
        averageHighestScore,
        recentAnalyses,
        categoryDistribution,
        activityOverTime,
      };
    },
  };
}
