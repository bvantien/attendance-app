import crypto from "crypto";
import classAttendanceTokenModel from "../models/classAttendanceTokenModel.js";

export const generateClassAttendanceToken = async (req, res) => {
  try {
    const { classSessionId } = req.body;
    const token = "class:" + crypto.randomBytes(16).toString("hex");
    const expiresAt = new Date(Date.now() + 30 * 1000);

    const newToken = new classAttendanceTokenModel({
      classSession: classSessionId,
      token: token.replace(/^class:/, ""),
      expiresAt,
    });

    await newToken.save();

    res.json({
      success: true,
      message: "Class attendance token generated successfully",
      token,
      expiresAt: newToken.expiresAt,
      createdAt: newToken.createdAt,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error generating class attendance token",
    });
  }
};

export const invalidateClassAttendanceToken = async (req, res) => {
  try {
    const { token } = req.body;
    const cleanToken = token.replace(/^class:/, "");
    const classAttendanceToken = await classAttendanceTokenModel.findOne({
      token: cleanToken,
    });

    if (!classAttendanceToken) {
      return res.json({
        success: false,
        message: "Class attendance token not found",
      });
    }

    classAttendanceToken.expiresAt = new Date();
    classAttendanceToken.isInvalidated = true;
    await classAttendanceToken.save();

    res.json({
      success: true,
      message: "Class attendance token invalidated successfully",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error invalidating class attendance token",
    });
  }
};
