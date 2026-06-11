import { Router } from "express";
import * as forecastController from "../controllers/forecast.controller";

const router = Router();

router.get("/accuracy", forecastController.getForecastAccuracy);
router.get("/compare", forecastController.getForecastCompare);
router.get("/:id", forecastController.getForecastById);
router.get("/", forecastController.getForecastList);
router.post("/", forecastController.createForecast);
router.post("/generate", forecastController.generateForecast);

export default router;
