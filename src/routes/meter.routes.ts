import { Router } from "express";
import * as meterController from "../controllers/meter.controller";

const router = Router();

router.get("/:id/data", meterController.getMeterData);
router.get("/:id", meterController.getMeterById);
router.get("/", meterController.getMeters);
router.post("/batch-import", meterController.batchImportMeters);
router.post("/:id/bind", meterController.bindMeter);
router.post("/", meterController.createMeter);
router.put("/:id", meterController.updateMeter);
router.delete("/:id", meterController.deleteMeter);

export default router;
