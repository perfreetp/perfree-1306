import { Router } from "express";
import * as buildingController from "../controllers/building.controller";

const router = Router();

router.get("/stats/summary", buildingController.getBuildingStats);
router.get("/:id/enterprises", buildingController.getEnterprisesByBuilding);
router.get("/:id", buildingController.getBuildingById);
router.get("/", buildingController.getBuildings);
router.post("/", buildingController.createBuilding);
router.put("/:id", buildingController.updateBuilding);
router.delete("/:id", buildingController.deleteBuilding);

export default router;
