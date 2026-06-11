import { Router } from "express";
import * as quotaController from "../controllers/quota.controller";

const router = Router();

router.get("/", quotaController.listQuotas);
router.get("/:id", quotaController.getQuotaById);
router.post("/", quotaController.createQuota);
router.put("/:id", quotaController.updateQuota);
router.delete("/:id", quotaController.deleteQuota);
router.get("/usage/:enterpriseId", quotaController.getQuotaUsage);
router.post("/batch-allocate", quotaController.batchAllocate);

export default router;
