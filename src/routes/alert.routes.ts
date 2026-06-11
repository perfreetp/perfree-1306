import { Router } from "express";
import * as alertController from "../controllers/alert.controller";

const router = Router();

router.get("/unread-count", alertController.getUnreadCount);
router.get("/subscriptions", alertController.getSubscriptions);
router.post("/subscriptions", alertController.createSubscription);
router.put("/subscriptions/:id", alertController.updateSubscription);
router.delete("/subscriptions/:id", alertController.deleteSubscription);
router.post("/subscriptions/:id/test", alertController.testSubscription);
router.get("/:id", alertController.getAlertById);
router.put("/:id/read", alertController.markAlertAsRead);
router.put("/:id/handle", alertController.handleAlert);
router.get("/", alertController.getAlerts);
router.post("/", alertController.createAlert);

export default router;
