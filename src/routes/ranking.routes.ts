import { Router } from "express";
import * as rankingController from "../controllers/ranking.controller";

const router = Router();

router.get("/energy", rankingController.getEnergyRanking);
router.get("/carbon", rankingController.getCarbonRanking);
router.get("/cost", rankingController.getCostRanking);
router.get("/efficiency", rankingController.getEfficiencyRanking);
router.get("/trend", rankingController.getRankingTrend);

export default router;
