import { sendSuccess } from "../../utils/response.js";

export function createDashboardController({ historyService }) {
  return {
    async getStats(req, res, next) {
      try {
        res.set("Cache-Control", "no-store");
        const stats = await historyService.getDashboardStats(req.ownerId);
        return sendSuccess(res, stats, "Dashboard statistics retrieved.");
      } catch (error) {
        return next(error);
      }
    },
  };
}
