import express from "express";
import multer from "multer";
import {
  checkUnique,
  createUser,
  deleteUser,
  getMe,
  getUsers,
  importUsers,
  updateUser,
} from "../controllers/userController.js";
import { authenticateToken } from "../middlewares/authMiddleware.js";

const userRouter = express.Router();

const upload = multer({ dest: "uploads/" });

userRouter.use(authenticateToken);

userRouter.get("/", getUsers);

userRouter.post("/check-unique", checkUnique);

userRouter.post("/", createUser);

userRouter.post("/importUsers", upload.single("file"), importUsers);

userRouter.put("/:id", updateUser);

userRouter.delete("/:id", deleteUser);

userRouter.get("/me", getMe);

export default userRouter;
