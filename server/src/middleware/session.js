import { parseOwnerCookie } from "../utils/cookies.js";

export function attachSessionOwner(req, res, next) {
  req.ownerId = parseOwnerCookie(req);
  return next();
}
