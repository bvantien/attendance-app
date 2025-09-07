import mongoose from "mongoose";

const eventAttendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    eventSession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "eventSession",
      required: true,
    },
    status: {
      type: String,
      enum: ["dunggio", "tre", "vang"],
      required: true,
    },
    method: {
      type: String,
      enum: ["qrcode", "thucong"],
      required: true,
    },
    timestamp: { type: Date, required: true },
  },
  { timestamps: true }
);

eventAttendanceSchema.index({ student: 1, eventSession: 1 }, { unique: true });

const eventAttendanceModel = mongoose.model(
  "eventAttendance",
  eventAttendanceSchema
);

export default eventAttendanceModel;
