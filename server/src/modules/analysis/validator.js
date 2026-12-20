import { CATEGORIES, SEARCH_SCOPES } from "../../constants/categories.js";
import { LIMITS } from "../../constants/limits.js";
import { hasMeaningfulContent } from "../../algorithms/preprocessing.js";
import { extractKeywords } from "../../algorithms/keywordExtraction.js";

export function validateAnalyzeIdeaBody(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      ok: false,
      message: "Request body must be a valid JSON object.",
    };
  }

  // Accept "description" (canonical) or legacy "idea" for backward compatibility.
  const hasDescription = Object.prototype.hasOwnProperty.call(body, "description");
  const rawInput = hasDescription ? body.description : body.idea;

  if (typeof rawInput !== "string") {
    return {
      ok: false,
      message: "Idea description must be a text string.",
    };
  }

  const description = rawInput.trim();
  if (!description) {
    return {
      ok: false,
      message: "Please enter an idea description before analyzing.",
    };
  }

  if (description.length < LIMITS.MIN_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      message: `Idea description must be at least ${LIMITS.MIN_DESCRIPTION_LENGTH} characters long.`,
    };
  }

  if (description.length > LIMITS.MAX_DESCRIPTION_LENGTH) {
    return {
      ok: false,
      message: `Idea description must not exceed ${LIMITS.MAX_DESCRIPTION_LENGTH} characters.`,
    };
  }

  const keywords = extractKeywords(description);
  if (!hasMeaningfulContent(description, LIMITS.MIN_DISTINCT_KEYWORDS) || keywords.length < LIMITS.MIN_DISTINCT_KEYWORDS) {
    return {
      ok: false,
      message:
        "Please include at least two meaningful, non-generic domain keywords (avoid filler or placeholder text).",
    };
  }

  let title = "";
  if (body.title !== undefined && body.title !== null) {
    if (typeof body.title !== "string") {
      return { ok: false, message: "Title must be a text string." };
    }
    title = body.title.trim();
    if (title.length > LIMITS.MAX_TITLE_LENGTH) {
      return {
        ok: false,
        message: `Title must not exceed ${LIMITS.MAX_TITLE_LENGTH} characters.`,
      };
    }
  }

  let category = "Other";
  if (body.category !== undefined && body.category !== null && body.category !== "") {
    if (typeof body.category !== "string" || !CATEGORIES.includes(body.category)) {
      return { ok: false, message: "Selected category is not supported." };
    }
    category = body.category;
  }

  let scope = "global";
  if (body.scope !== undefined && body.scope !== null && body.scope !== "") {
    if (typeof body.scope !== "string" || !SEARCH_SCOPES.includes(body.scope.toLowerCase())) {
      return { ok: false, message: "Search scope must be global, national, or regional." };
    }
    scope = body.scope.toLowerCase();
  }

  let region = "";
  if (body.region !== undefined && body.region !== null) {
    if (typeof body.region !== "string") {
      return { ok: false, message: "Region must be a text string." };
    }
    region = body.region.trim();
  }

  if (scope !== "global") {
    if (region.length < 2) {
      return {
        ok: false,
        message: `Please enter a region name when using ${scope} scope (for example: Visakhapatnam, India).`,
      };
    }
    if (region.length > LIMITS.MAX_REGION_LENGTH) {
      return {
        ok: false,
        message: `Region must not exceed ${LIMITS.MAX_REGION_LENGTH} characters.`,
      };
    }
  } else {
    region = "";
  }

  const save = body.save === true;

  return {
    ok: true,
    value: {
      title,
      description,
      category,
      scope,
      region,
      save,
      keywords,
    },
  };
}
