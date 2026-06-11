import { Router } from "express";
import * as demandResponseController from "../controllers/demandResponse.controller";

const router = Router();

router.get("/events", demandResponseController.getEvents);
router.get("/events/:id", demandResponseController.getEventById);
router.post("/events", demandResponseController.createEvent);
router.put("/events/:id", demandResponseController.updateEvent);
router.delete("/events/:id", demandResponseController.deleteEvent);
router.post("/events/:id/publish", demandResponseController.publishEvent);
router.post("/events/:id/settle", demandResponseController.settleEvent);

router.get("/registrations", demandResponseController.getRegistrations);
router.get("/registrations/my", demandResponseController.getMyRegistrations);
router.post("/registrations", demandResponseController.createRegistration);
router.put("/registrations/:id", demandResponseController.updateRegistration);
router.post("/registrations/:id/approve", demandResponseController.approveRegistration);
router.post("/registrations/:id/reject", demandResponseController.rejectRegistration);

router.get("/effect/:eventId", demandResponseController.getEffectEvaluation);

export default router;
