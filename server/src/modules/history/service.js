import { notFoundError, serviceUnavailableError } from "../../utils/errors.js";
import { generateOwnerToken } from "../../utils/cookies.js";

export function createHistoryService({
  repository,
  isDatabaseConnected = () => false,
}) {
  function requireDatabase() {
    if (!isDatabaseConnected()) {
      throw serviceUnavailableError(
        "Analysis history requires a MongoDB connection.",
      );
    }
  }

  return {
    async listReports(ownerId, filters) {
      requireDatabase();
      if (!ownerId) return [];
      return repository.findByOwner(ownerId, filters);
    },

    async getReportById(id, ownerId) {
      requireDatabase();
      if (!ownerId) {
        throw notFoundError("Saved report not found.");
      }
      const report = await repository.findByIdAndOwner(id, ownerId);
      if (!report) {
        throw notFoundError("Saved report not found.");
      }
      return report;
    },

    async saveReport(ownerId, reportData) {
      requireDatabase();
      const effectiveOwner = ownerId || generateOwnerToken();
      const { report, duplicate } = await repository.create(
        effectiveOwner,
        reportData,
      );
      return {
        report,
        duplicate,
        ownerId: effectiveOwner,
        isNewOwner: !ownerId,
      };
    },

    async deleteReport(id, ownerId) {
      requireDatabase();
      if (!ownerId) {
        throw notFoundError("Saved report not found.");
      }
      const deleted = await repository.deleteByIdAndOwner(id, ownerId);
      if (!deleted) {
        throw notFoundError("Saved report not found.");
      }
      return { deleted: true, id };
    },

    async getDashboardStats(ownerId) {
      requireDatabase();
      if (!ownerId) {
        return {
          totalAnalyses: 0,
          averageHighestScore: 0,
          recentAnalyses: [],
          categoryDistribution: [],
          activityOverTime: [],
        };
      }
      return repository.getDashboardStats(ownerId);
    },
  };
}
