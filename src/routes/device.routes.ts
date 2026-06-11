import { Router } from "express";
import * as deviceController from "../controllers/device.controller";

const router = Router();

router.get("/stats/summary", deviceController.getDeviceStats);
router.get("/running", deviceController.getRunningDevices);
router.get("/:id/status-logs", deviceController.getDeviceStatusLogs);
router.get("/:id", deviceController.getDeviceById);
router.post("/:id/start", deviceController.startDevice);
router.post("/:id/stop", deviceController.stopDevice);
router.get("/", deviceController.getDevices);
router.post("/", deviceController.createDevice);
router.put("/:id", deviceController.updateDevice);
router.delete("/:id", deviceController.deleteDevice);

export default router;
