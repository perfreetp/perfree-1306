import { Router } from "express";
import * as reportController from "../controllers/report.controller";

const router = Router();

router.get("/:id", reportController.getReportById);
router.get("/", reportController.getReports);
router.post("/generate", reportController.generateReport);
router.post("/:id/publish", reportController.publishReport);
router.post("/", reportController.createReport);
router.put("/:id", reportController.updateReport);
router.delete("/:id", reportController.deleteReport);

export default router;
