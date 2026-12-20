import { normalizeProjectResult } from "./providerInterface.js";

const SAMPLE_FIXTURES = [
  {
    name: "sample/food-bridge-india",
    description:
      "Sample fixture: mobile app connecting restaurants with local NGOs in India to redistribute surplus leftover food before expiry.",
    url: "https://github.com/example/food-bridge-india",
    source: "github",
    language: "JavaScript",
    stars: 42,
    topics: ["food-donation", "ngo", "sustainability", "india"],
    updatedAt: "2026-09-10T10:00:00Z",
  },
  {
    name: "sample/plate-share-ngo",
    description:
      "Sample fixture: food rescue and volunteer coordination portal helping shelters request surplus meals from nearby caterers.",
    url: "https://github.com/example/plate-share-ngo",
    source: "github",
    language: "TypeScript",
    stars: 19,
    topics: ["food-waste", "volunteers", "social-impact"],
    updatedAt: "2026-07-22T14:30:00Z",
  },
  {
    name: "sample/campus-study-buddy",
    description:
      "Sample fixture: adaptive education planner with offline quizzes, accessibility mode, and spaced repetition for students.",
    url: "https://github.com/example/campus-study-buddy",
    source: "github",
    language: "JavaScript",
    stars: 28,
    topics: ["education", "offline-first", "accessibility"],
    updatedAt: "2026-08-05T08:15:00Z",
  },
  {
    name: "sample/ci-issue-triage",
    description:
      "Sample fixture: developer tool automating GitHub issue classification, PR checks, and CI/CD workflow diagnostics.",
    url: "https://github.com/example/ci-issue-triage",
    source: "github",
    language: "JavaScript",
    stars: 63,
    topics: ["developer-tools", "cicd", "automation"],
    updatedAt: "2026-10-01T12:00:00Z",
  },
  {
    name: "sample/visakhapatnam-civic-grid",
    description:
      "Sample fixture: community reporting and NGO dispatch hub focused on Visakhapatnam Andhra Pradesh local initiatives.",
    url: "https://github.com/example/visakhapatnam-civic-grid",
    source: "github",
    language: "JavaScript",
    stars: 11,
    topics: ["civic-tech", "visakhapatnam", "andhra-pradesh"],
    updatedAt: "2026-06-18T16:45:00Z",
  },
  {
    name: "sample/devpost-meal-rescue",
    description:
      "Sample fixture: hackathon submission for expiry-prioritized food redistribution connecting hostels, kitchens, and charities.",
    url: "https://devpost.com/software/sample-meal-rescue",
    source: "devpost",
    language: "",
    stars: null,
    topics: ["hackathon", "food-donation"],
    updatedAt: "2026-05-12T09:00:00Z",
  },
];

/**
 * Deterministic fixture provider used ONLY when MOCK_MODE=true outside production.
 */
export function createMockProvider() {
  return {
    name: "mock",
    enabled: true,
    isMock: true,

    async search(query) {
      const tokens = String(query || "")
        .toLowerCase()
        .split(/\s+/)
        .filter((token) => token.length >= 3);
      const matched = SAMPLE_FIXTURES.filter((item) => {
        const text = `${item.name} ${item.description} ${item.topics.join(" ")}`.toLowerCase();
        return tokens.length === 0 || tokens.some((token) => text.includes(token));
      });
      const sourcePool = matched.length > 0 ? matched : SAMPLE_FIXTURES.slice(0, 3);
      return sourcePool
        .map((item) => normalizeProjectResult(item, item.source))
        .filter(Boolean);
    },
  };
}
