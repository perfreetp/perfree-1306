import { Router } from "express";
import * as suggestionController from "../controllers/suggestion.controller";

const router = Router();

router.get("/stats/summary", suggestionController.getSuggestionStatsSummary);
router.get("/:id", suggestionController.getSuggestionById);
router.put("/:id", suggestionController.updateSuggestion);
router.delete("/:id", suggestionController.deleteSuggestion);
router.get("/", suggestionController.getSuggestionList);
router.post("/", suggestionController.createSuggestion);
router.post("/generate", suggestionController.generateSuggestions);

export default router;
