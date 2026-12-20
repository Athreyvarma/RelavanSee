import { Router } from "express";
import { validateRequest } from "../../middleware/validate.js";
import {
  validateHistoryIdParam,
  validateHistoryQuery,
  validateSaveReportBody,
} from "./validator.js";

export function createHistoryRoutes(historyController) {
  const router = Router();
  router.get(
    "/history",
    validateRequest(validateHistoryQuery, "query"),
    historyController.list,
  );
  router.post(
    "/history",
    validateRequest(validateSaveReportBody, "body"),
    historyController.create,
  );
  router.get(
    "/history/:id",
    validateRequest(validateHistoryIdParam, "params"),
    historyController.getOne,
  );
  router.delete(
    "/history/:id",
    validateRequest(validateHistoryIdParam, "params"),
    historyController.remove,
  );
  return router;
}
