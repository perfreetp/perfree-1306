import { Router } from "express";
import * as enterpriseController from "../controllers/enterprise.controller";

const router = Router();

router.get("/stats/summary", enterpriseController.getEnterpriseStats);
router.get("/:id", enterpriseController.getEnterpriseById);
router.get("/", enterpriseController.getEnterprises);
router.post("/", enterpriseController.createEnterprise);
router.put("/:id", enterpriseController.updateEnterprise);
router.delete("/:id", enterpriseController.deleteEnterprise);

export default router;
