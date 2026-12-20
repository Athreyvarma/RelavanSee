export const CATEGORIES = [
  "Artificial Intelligence",
  "Healthcare",
  "Education",
  "Agriculture",
  "Finance",
  "Sustainability",
  "Social Impact",
  "Developer Tools",
  "Cloud and DevOps",
  "Hackathon Idea",
  "Other",
];

export const SEARCH_SCOPES = ["global", "national", "regional"];

export const SIMILARITY_BANDS = [
  { key: "low", label: "Low textual similarity", min: 0, max: 29 },
  { key: "moderate", label: "Moderate textual similarity", min: 30, max: 59 },
  { key: "high", label: "High textual similarity", min: 60, max: 79 },
  { key: "very_high", label: "Very high textual similarity", min: 80, max: 100 },
];

export function classifySimilarityBand(score) {
  if (!Number.isFinite(score) || score < 0) {
    return { key: "none", label: "No retrieved matches" };
  }
  const band =
    SIMILARITY_BANDS.find((entry) => score >= entry.min && score <= entry.max) ||
    SIMILARITY_BANDS[0];
  return { key: band.key, label: band.label };
}
