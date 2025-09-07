import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import connectDB from "./config/db.js";
import authRouter from "./routes/authRoute.js";
import userRouter from "./routes/userRoute.js";
import classRouter from "./routes/classRoute.js";
import eventRouter from "./routes/eventRoute.js";
import classSessionRouter from "./routes/classSessionRoute.js";
import eventSessionRouter from "./routes/eventSessionRoute.js";
import classAttendanceTokenRouter from "./routes/classAttendanceTokenRoute.js";
import classAttendanceRouter from "./routes/classAttendanceRoute.js";
import eventAttendanceTokenRouter from "./routes/eventAttendanceTokenRoute.js";
import eventAttendanceRouter from "./routes/eventAttendanceRoute.js";

const app = express();
const port = 3000;

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

app.set("io", io);

io.on("connection", (socket) => {
  socket.on("join-session", ({ type, sessionId }) => {
    socket.join(`${type}Session_${sessionId}`);
  });
  socket.on("leave-session", ({ type, sessionId }) => {
    socket.leave(`${type}Session_${sessionId}`);
  });
});

app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
  })
);
app.use(cors());

connectDB();

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/classes", classRouter);
app.use("/api/events", eventRouter);
app.use("/api/class-sessions", classSessionRouter);
app.use("/api/event-sessions", eventSessionRouter);
app.use("/api/class-attendance-token", classAttendanceTokenRouter);
app.use("/api/class-attendance", classAttendanceRouter);
app.use("/api/event-attendance-token", eventAttendanceTokenRouter);
app.use("/api/event-attendance", eventAttendanceRouter);

app.get("/", (req, res) => {
  res.send("API Working");
});

httpServer.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
