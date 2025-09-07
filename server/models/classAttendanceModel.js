import mongoose from "mongoose";

const classAttendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    classSession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "classSession",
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

classAttendanceSchema.index({ student: 1, classSession: 1 }, { unique: true });

const classAttendanceModel = mongoose.model(
  "classAttendance",
  classAttendanceSchema
);

export default classAttendanceModel;
