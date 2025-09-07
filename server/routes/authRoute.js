import express from "express";
import {
  changePassword,
  signIn,
  signInStudent,
  signInUser,
} from "../controllers/authController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const authRouter = express.Router();

authRouter.post("/sign-in", signIn);

authRouter.post("/user-sign-in", signInUser);

authRouter.post("/student-sign-in", signInStudent);

authRouter.post("/change-password", authenticateToken, changePassword);

export default authRouter;
