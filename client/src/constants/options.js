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

export const SEARCH_SCOPES = [
  {
    value: "global",
    label: "Global",
    description: "Search public projects worldwide without regional filtering.",
  },
  {
    value: "national",
    label: "National",
    description: "Prioritize keyword-based matches mentioning your country first.",
  },
  {
    value: "regional",
    label: "Regional",
    description: "Prioritize keyword-based matches mentioning your city or state first.",
  },
];

export const LIMITS = {
  MIN_DESCRIPTION: 10,
  MAX_DESCRIPTION: 1000,
  MAX_TITLE: 120,
  MAX_REGION: 120,
};
