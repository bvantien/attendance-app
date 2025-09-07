import express from "express";
import multer from "multer";
import {
  checkUnique,
  createClass,
  deleteClass,
  getAllClasses,
  getClassesByLecturer,
  getClassesByStudent,
  importClasses,
  updateClass,
} from "../controllers/classController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const classRouter = express.Router();

const upload = multer({ dest: "uploads/" });

classRouter.use(authenticateToken);

classRouter.get("/", getAllClasses);

classRouter.post("/check-unique", checkUnique);

classRouter.post("/", createClass);

classRouter.post("/importClasses", upload.single("file"), importClasses);

classRouter.put("/:id", updateClass);

classRouter.delete("/:id", deleteClass);

classRouter.get("/by-lecturer", getClassesByLecturer);

classRouter.get("/by-student", getClassesByStudent);

export default classRouter;
