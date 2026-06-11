import { Router } from "express";
import * as billController from "../controllers/bill.controller";

const router = Router();

router.get("/enterprise/:enterpriseId", billController.getEnterpriseBills);
router.get("/:id/items", billController.getBillItems);
router.get("/:id", billController.getBillById);
router.get("/", billController.getBills);
router.post("/generate", billController.generateMonthlyBills);
router.post("/split", billController.splitBill);
router.post("/:id/pay", billController.payBill);
router.post("/", billController.createBill);
router.put("/:id", billController.updateBill);
router.delete("/:id", billController.deleteBill);

export default router;
