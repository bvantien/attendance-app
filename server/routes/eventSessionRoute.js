import express from "express";
import {
  createEventSession,
  deleteEventSession,
  getEventSessionsByEvent,
  updateEventSession,
} from "../controllers/eventSessionController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const eventSessionRouter = express.Router();

eventSessionRouter.use(authenticateToken);

eventSessionRouter.post("/", createEventSession);

eventSessionRouter.get("/:eventId", getEventSessionsByEvent);

eventSessionRouter.put("/:id", updateEventSession);

eventSessionRouter.delete("/:id", deleteEventSession);

export default eventSessionRouter;
