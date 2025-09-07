import express from "express";
import {
  createClassSession,
  deleteClassSession,
  getClassSessionsByClass,
  updateClassSession,
} from "../controllers/classSessionController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const classSessionRouter = express.Router();

classSessionRouter.use(authenticateToken);

classSessionRouter.post("/", createClassSession);

classSessionRouter.get("/:classId", getClassSessionsByClass);

classSessionRouter.put("/:id", updateClassSession);

classSessionRouter.delete("/:id", deleteClassSession);

export default classSessionRouter;
