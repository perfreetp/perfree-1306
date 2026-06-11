import { Router } from "express";
import * as tariffController from "../controllers/tariff.controller";

const router = Router();

router.get("/", tariffController.listTariffs);
router.get("/:id", tariffController.getTariffById);
router.post("/", tariffController.createTariff);
router.put("/:id", tariffController.updateTariff);
router.delete("/:id", tariffController.deleteTariff);
router.post("/calculate", tariffController.calculateCost);

export default router;
