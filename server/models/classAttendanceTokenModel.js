import mongoose from "mongoose";

const classAttendanceTokenSchema = new mongoose.Schema(
  {
    classSession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "classSession",
      required: true,
    },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    isInvalidated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

classAttendanceTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const classAttendanceTokenModel = mongoose.model(
  "classAttendanceToken",
  classAttendanceTokenSchema
);

export default classAttendanceTokenModel;
