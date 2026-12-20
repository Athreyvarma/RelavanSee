import { sendSuccess } from "../../utils/response.js";
import { setOwnerCookie } from "../../utils/cookies.js";

export function createAnalysisController({ analysisService, config }) {
  return {
    async analyze(req, res, next) {
      try {
        const result = await analysisService.analyzeIdea(
          req.validated.body,
          req.ownerId,
        );
        if (result.ownerId) {
          setOwnerCookie(res, result.ownerId, {
            cookieSecure: config?.cookieSecure,
          });
        }
        return sendSuccess(res, result.report, "Idea analysis completed.");
      } catch (error) {
        return next(error);
      }
    },
  };
}
