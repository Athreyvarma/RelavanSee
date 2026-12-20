export function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function canonicalizeUrl(rawUrl) {
  if (!isSafeHttpUrl(rawUrl)) return "";
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    let pathname = parsed.pathname.replace(/\/+$/, "");
    if (host === "github.com") {
      pathname = pathname.toLowerCase().replace(/\.git$/, "");
    }
    return `https://${host}${pathname}`;
  } catch {
    return "";
  }
}
