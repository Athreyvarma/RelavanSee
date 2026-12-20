import { LIMITS } from "../constants/options.js";

export function validateIdeaForm({ title, description, scope, region }) {
  const errors = {};
  const trimmedDesc = String(description || "").trim();

  if (!trimmedDesc) {
    errors.description = "Please describe your project idea before analyzing.";
  } else if (trimmedDesc.length < LIMITS.MIN_DESCRIPTION) {
    errors.description = `Enter at least ${LIMITS.MIN_DESCRIPTION} characters.`;
  } else if (trimmedDesc.length > LIMITS.MAX_DESCRIPTION) {
    errors.description = `Keep your description within ${LIMITS.MAX_DESCRIPTION} characters.`;
  }

  if (String(title || "").trim().length > LIMITS.MAX_TITLE) {
    errors.title = `Title must be ${LIMITS.MAX_TITLE} characters or fewer.`;
  }

  if (scope !== "global") {
    const trimmedRegion = String(region || "").trim();
    if (trimmedRegion.length < 2) {
      errors.region = `Enter a region name for ${scope} search (e.g., Visakhapatnam, India).`;
    } else if (trimmedRegion.length > LIMITS.MAX_REGION) {
      errors.region = `Region must be ${LIMITS.MAX_REGION} characters or fewer.`;
    }
  }

  return errors;
}
