import { Router } from "express";

export function createDashboardRoutes(dashboardController) {
  const router = Router();
  router.get("/dashboard/stats", dashboardController.getStats);
  return router;
}
