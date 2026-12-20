import { sendSuccess } from "../../utils/response.js";
import { setOwnerCookie } from "../../utils/cookies.js";

export function createHistoryController({ historyService, config }) {
  return {
    async list(req, res, next) {
      try {
        res.set("Cache-Control", "no-store");
        const filters = req.validated?.query || {};
        const reports = await historyService.listReports(req.ownerId, filters);
        return sendSuccess(res, { reports }, "History retrieved.");
      } catch (error) {
        return next(error);
      }
    },

    async getOne(req, res, next) {
      try {
        res.set("Cache-Control", "no-store");
        const { id } = req.validated.params;
        const report = await historyService.getReportById(id, req.ownerId);
        return sendSuccess(res, { report }, "Report retrieved.");
      } catch (error) {
        return next(error);
      }
    },

    async create(req, res, next) {
      try {
        const result = await historyService.saveReport(
          req.ownerId,
          req.validated.body,
        );
        setOwnerCookie(res, result.ownerId, {
          cookieSecure: config?.cookieSecure,
        });
        return sendSuccess(
          res,
          { report: result.report, duplicate: result.duplicate },
          result.duplicate
            ? "This report was already saved recently."
            : "Report saved for 7 days.",
          result.duplicate ? 200 : 201,
        );
      } catch (error) {
        return next(error);
      }
    },

    async remove(req, res, next) {
      try {
        const { id } = req.validated.params;
        const outcome = await historyService.deleteReport(id, req.ownerId);
        return sendSuccess(res, outcome, "Report deleted.");
      } catch (error) {
        return next(error);
      }
    },
  };
}
