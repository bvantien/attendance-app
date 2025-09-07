import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
  },
  { timestamps: true }
);

const eventModel = mongoose.model("event", eventSchema);

export default eventModel;
