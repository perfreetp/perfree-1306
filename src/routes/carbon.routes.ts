import { Router } from "express";
import * as carbonController from "../controllers/carbon.controller";

const router = Router();

router.get("/emissions", carbonController.getCarbonEmissions);
router.get("/budgets", carbonController.listCarbonBudgets);
router.post("/budgets", carbonController.createCarbonBudget);
router.get("/budgets/:id", carbonController.getCarbonBudgetById);
router.put("/budgets/:id", carbonController.updateCarbonBudget);
router.post("/calculate", carbonController.calculateCarbon);
router.post("/budgets/allocate", carbonController.allocateCarbonBudgets);
router.get("/summary", carbonController.getCarbonSummary);

export default router;
