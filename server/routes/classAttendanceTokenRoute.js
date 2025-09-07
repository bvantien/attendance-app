import express from "express";
import {
  generateClassAttendanceToken,
  invalidateClassAttendanceToken,
} from "../controllers/classAttendanceTokenController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const classAttendanceTokenRouter = express.Router();

classAttendanceTokenRouter.use(authenticateToken);

classAttendanceTokenRouter.post("/generate", generateClassAttendanceToken);

classAttendanceTokenRouter.post("/invalidate", invalidateClassAttendanceToken);

export default classAttendanceTokenRouter;
