import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    lecturer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
  },
  { timestamps: true }
);

const classModel = mongoose.model("class", classSchema);

export default classModel;
