import { randomBytes } from "node:crypto";
import { LIMITS } from "../constants/limits.js";

const COOKIE_NAME = "history";
const TOKEN_PATTERN = /(?:^|;\s*)history=([a-f0-9]{64})(?:;|$)/;

export function parseOwnerCookie(req) {
  const header = req.headers?.cookie;
  if (typeof header !== "string") return null;
  const match = header.match(TOKEN_PATTERN);
  return match ? match[1] : null;
}

export function generateOwnerToken() {
  return randomBytes(32).toString("hex");
}

export function setOwnerCookie(res, owner, { cookieSecure = false } = {}) {
  res.cookie(COOKIE_NAME, owner, {
    httpOnly: true,
    sameSite: "strict",
    secure: Boolean(cookieSecure),
    maxAge: LIMITS.COOKIE_MAX_AGE_MS,
    path: "/",
  });
}
