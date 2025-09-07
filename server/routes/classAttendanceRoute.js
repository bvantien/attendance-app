import express from "express";
import {
  deleteAttendance,
  getAttendancesByClassSession,
  getAttendancesByStudent,
  manualAttendance,
  qrAttendance,
} from "../controllers/classAttendanceController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const classAttendanceRouter = express.Router();

classAttendanceRouter.use(authenticateToken);

classAttendanceRouter.get("/by-student/:classId", getAttendancesByStudent);

classAttendanceRouter.get(
  "/by-class-session/:classSessionId",
  getAttendancesByClassSession
);

classAttendanceRouter.post("/manual", manualAttendance);

classAttendanceRouter.post("/qr", qrAttendance);

classAttendanceRouter.post("/delete", deleteAttendance);

export default classAttendanceRouter;
