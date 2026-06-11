import { Router } from "express";
import * as anomalyController from "../controllers/anomaly.controller";

const router = Router();

router.get("/stats/summary", anomalyController.getAnomalyStatsSummary);
router.get("/:id", anomalyController.getAnomalyById);
router.put("/:id", anomalyController.updateAnomaly);
router.delete("/:id", anomalyController.deleteAnomaly);
router.get("/", anomalyController.getAnomalyList);
router.post("/", anomalyController.createAnomaly);
router.post("/detect", anomalyController.detectAnomalies);

export default router;
