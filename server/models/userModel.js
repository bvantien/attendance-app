import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    email: { type: String, require: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["sinhvien", "giangvien", "nhanvien"],
      required: true,
    },
  },
  { timestamps: true }
);

const userModel = mongoose.model("user", userSchema);

export default userModel;
