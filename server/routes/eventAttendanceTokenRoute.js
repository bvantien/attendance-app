import express from "express";
import {
  generateEventAttendanceToken,
  invalidateEventAttendanceToken,
} from "../controllers/eventAttendanceTokenController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const eventAttendanceTokenRouter = express.Router();

eventAttendanceTokenRouter.use(authenticateToken);

eventAttendanceTokenRouter.post("/generate", generateEventAttendanceToken);

eventAttendanceTokenRouter.post("/invalidate", invalidateEventAttendanceToken);

export default eventAttendanceTokenRouter;
