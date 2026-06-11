import { Router } from "express";
import * as energyController from "../controllers/energy.controller";

const router = Router();

router.get("/realtime", energyController.getRealtimeData);
router.get("/statistics", energyController.getStatistics);
router.get("/trend", energyController.getTrendData);
router.get("/ranking", energyController.getRanking);
router.get("/summary", energyController.getSummary);
router.post("/data", energyController.reportEnergyData);

export default router;
