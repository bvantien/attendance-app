import express from "express";
import {
  deleteAttendance,
  getAttendancesByEventSession,
  getAttendancesByStudent,
  manualAttendance,
  qrAttendance,
} from "../controllers/eventAttendanceController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const eventAttendanceRouter = express.Router();

eventAttendanceRouter.use(authenticateToken);

eventAttendanceRouter.get("/by-student/:eventId", getAttendancesByStudent);

eventAttendanceRouter.get(
  "/by-event-session/:eventSessionId",
  getAttendancesByEventSession
);

eventAttendanceRouter.post("/manual", manualAttendance);

eventAttendanceRouter.post("/qr", qrAttendance);

eventAttendanceRouter.post("/delete", deleteAttendance);

export default eventAttendanceRouter;
