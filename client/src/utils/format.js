export function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function formatRelativeDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatShortDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function truncate(text, max = 140) {
  const safe = String(text || "");
  if (safe.length <= max) return safe;
  return `${safe.slice(0, max - 1).trim()}…`;
}

export function formatSourceName(source) {
  const map = {
    github: "GitHub",
    devpost: "Devpost",
    devfolio: "Devfolio",
    hackathon: "Hackathon",
    mock: "Sample Fixtures",
  };
  return map[String(source || "").toLowerCase()] || source || "Source";
}
