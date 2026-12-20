const DOMAIN_RULES = [
  {
    matchTerms: ["food", "meal", "restaurant", "ngo", "donation", "hunger", "surplus", "leftover", "shelter"],
    suggestions: [
      {
        title: "Expiry-time prioritization",
        dimension: "Operations",
        rationale: "Investigate whether nearby food-rescue projects prioritize pickups by spoilage window.",
        action: "Explore urgent pickup queues sorted by food type, preparation time, and safe-delivery window.",
      },
      {
        title: "Demand-based NGO matching",
        dimension: "Underserved Users",
        rationale: "Equal distribution may overlook smaller shelters with urgent capacity needs.",
        action: "Investigate matching surplus batches to real-time meal requests and dietary restrictions.",
      },
      {
        title: "Volunteer pickup coordination",
        dimension: "Real-Time Collaboration",
        rationale: "Coordinating restaurants, volunteers, and shelters is often a practical bottleneck.",
        action: "Consider route batching, pickup confirmation checklists, and handoff timestamps.",
      },
    ],
  },
  {
    matchTerms: ["education", "student", "learn", "learning", "course", "quiz", "school", "campus", "tutor"],
    categories: ["Education"],
    suggestions: [
      {
        title: "Adaptive learning paths",
        dimension: "Personalization",
        rationale: "Static study lists may not adapt to a learner's actual pace or weak concepts.",
        action: "Investigate short diagnostic checks that adjust topic order and revision intervals.",
      },
      {
        title: "Offline-first study access",
        dimension: "Offline Use",
        rationale: "Students with intermittent internet connections benefit from downloadable study packs.",
        action: "Explore caching notes, quizzes, and progress locally with background sync when online.",
      },
      {
        title: "Accessibility & regional languages",
        dimension: "Accessibility",
        rationale: "Screen-reader compatibility and local-language terminology can broaden reach meaningfully.",
        action: "Investigate keyboard-first navigation, readable transcripts, and multilingual glossaries.",
      },
    ],
  },
  {
    matchTerms: ["developer", "github", "repo", "code", "debug", "api", "ci", "cd", "devops", "deploy", "issue", "cloud"],
    categories: ["Developer Tools", "Cloud and DevOps"],
    suggestions: [
      {
        title: "CI/CD workflow integration",
        dimension: "Integrations",
        rationale: "Developers adopt tools more easily when they fit inside existing pull-request checks.",
        action: "Investigate a lightweight webhook, CLI command, or GitHub Action integration.",
      },
      {
        title: "Automated issue classification",
        dimension: "Automation",
        rationale: "Manual triage slows teams down once issue volume grows.",
        action: "Explore deterministic labeling, duplicate-link hints, and severity checklists.",
      },
      {
        title: "Clear diagnostic metrics",
        dimension: "Measurable Outcomes",
        rationale: "Actionable output matters more than raw logs or vague warnings.",
        action: "Define concrete before/after metrics such as time-to-triage or build failure rate.",
      },
    ],
  },
  {
    matchTerms: ["health", "clinic", "hospital", "patient", "medical", "medicine", "mental", "wellness"],
    categories: ["Healthcare"],
    suggestions: [
      {
        title: "Privacy-minimized data handling",
        dimension: "Privacy",
        rationale: "Healthcare ideas carry strict trust and confidentiality expectations.",
        action: "Investigate local-first storage, anonymization, and clear consent flows from day one.",
      },
      {
        title: "Low-bandwidth & accessibility support",
        dimension: "Accessibility",
        rationale: "Rural clinics and older patients often rely on simpler devices and slower networks.",
        action: "Explore large-print interfaces, voice/audio prompts, and offline record queues.",
      },
    ],
  },
  {
    matchTerms: ["farm", "farmer", "crop", "soil", "agriculture", "irrigation", "weather", "harvest"],
    categories: ["Agriculture"],
    suggestions: [
      {
        title: "Regional language & voice guidance",
        dimension: "Regional Languages",
        rationale: "Adoption increases when alerts match the language and units farmers already use.",
        action: "Investigate localized terminology, icon-heavy dashboards, and SMS-friendly summaries.",
      },
      {
        title: "Field-ready offline operation",
        dimension: "Offline Use",
        rationale: "Farm connectivity is frequently patchy during peak field hours.",
        action: "Explore saving observations offline and syncing automatically once signal returns.",
      },
    ],
  },
];

const GENERAL_RULES = [
  {
    title: "Narrow to one underserved user segment",
    dimension: "Underserved Users",
    rationale: "Broad projects compete directly with established general-purpose tools.",
    action: "Test narrowing your audience to a specific campus, community, language group, or workflow constraint.",
  },
  {
    title: "Define a measurable outcome",
    dimension: "Measurable Outcomes",
    rationale: "Judges and users value verifiable impact over feature lists.",
    action: "Pick one metric you can measure in a prototype (time saved, error reduction, or response speed).",
  },
  {
    title: "Investigate offline or low-bandwidth resilience",
    dimension: "Offline Use",
    rationale: "Many demos assume fast, continuous connectivity.",
    action: "Review whether graceful offline caching or retry states could meaningfully improve reliability.",
  },
  {
    title: "Design for privacy and minimal data collection",
    dimension: "Privacy",
    rationale: "Avoiding unnecessary accounts or personal data reduces risk and onboarding friction.",
    action: "Check which fields are truly required and how users can export or delete their data.",
  },
  {
    title: "Improve accessibility and regional language support",
    dimension: "Accessibility",
    rationale: "Inclusive interfaces often unlock real-world use cases overlooked in student builds.",
    action: "Audit keyboard navigation, contrast, captions, and localized terminology.",
  },
];

/**
 * Deterministic rule-based suggestion provider.
 * Wrapped behind a simple provider interface so an LLM provider could be added later
 * without changing the analysis service.
 */
export function createRuleBasedSuggestionProvider() {
  return {
    name: "rule-based-v1",

    async generate({ description = "", category = "Other", keywords = [], matches = [], scope = "global", region = "" }) {
      const textTokens = new Set([
        ...keywords.map((k) => k.toLowerCase()),
        ...String(description)
          .toLowerCase()
          .match(/[a-z0-9]+/g) || [],
      ]);

      const suggestions = [];
      const seenTitles = new Set();

      const add = (entry) => {
        if (!entry || seenTitles.has(entry.title)) return;
        seenTitles.add(entry.title);
        suggestions.push(entry);
      };

      for (const rule of DOMAIN_RULES) {
        const termMatch = rule.matchTerms.some((term) => textTokens.has(term));
        const categoryMatch = Array.isArray(rule.categories) && rule.categories.includes(category);
        if (termMatch || categoryMatch) {
          rule.suggestions.forEach(add);
        }
      }

      if (scope !== "global" && region) {
        add({
          title: `Tailor workflows for ${region}`,
          dimension: "Regional Languages",
          rationale: "Keyword-based search found limited location signals; local adoption needs grounded research.",
          action: `Investigate local language support, regional regulations, or community partners specific to ${region}.`,
        });
      }

      if (matches.length > 0) {
        const sharedSet = new Set(matches.flatMap((match) => match.shared || []));
        if (sharedSet.size >= 2) {
          const topShared = [...sharedSet].slice(0, 3).join(", ");
          add({
            title: "Differentiate beyond shared core terms",
            dimension: "Differentiation",
            rationale: `Retrieved projects frequently overlap on: ${topShared}.`,
            action: "Review the top matching repositories manually and identify one specific workflow step worth simplifying.",
          });
        }
      }

      for (const fallback of GENERAL_RULES) {
        if (suggestions.length >= 5) break;
        add(fallback);
      }

      return suggestions.slice(0, 5);
    },
  };
}
