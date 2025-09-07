import mongoose from "mongoose";

const eventAttendanceTokenSchema = new mongoose.Schema(
  {
    eventSession: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "eventSession",
      required: true,
    },
    token: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    isInvalidated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

eventAttendanceTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const eventAttendanceTokenModel = mongoose.model(
  "eventAttendanceToken",
  eventAttendanceTokenSchema
);

export default eventAttendanceTokenModel;
