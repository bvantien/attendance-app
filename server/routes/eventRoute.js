import express from "express";
import multer from "multer";
import {
  checkUnique,
  createEvent,
  deleteEvent,
  getAllEvents,
  getEventsByStaff,
  getEventsByStudent,
  importEvents,
  updateEvent,
} from "../controllers/eventController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const eventRouter = express.Router();

const upload = multer({ dest: "uploads/" });

eventRouter.use(authenticateToken);

eventRouter.get("/", getAllEvents);

eventRouter.post("/check-unique", checkUnique);

eventRouter.post("/", createEvent);

eventRouter.post("/importEvents", upload.single("file"), importEvents);

eventRouter.put("/:id", updateEvent);

eventRouter.delete("/:id", deleteEvent);

eventRouter.get("/by-staff", getEventsByStaff);

eventRouter.get("/by-student", getEventsByStudent);

export default eventRouter;
