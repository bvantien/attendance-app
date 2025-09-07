import crypto from "crypto";
import eventAttendanceTokenModel from "../models/eventAttendanceTokenModel.js";

export const generateEventAttendanceToken = async (req, res) => {
  try {
    const { eventSessionId } = req.body;
    const token = "event:" + crypto.randomBytes(16).toString("hex");
    const expiresAt = new Date(Date.now() + 30 * 1000);

    const newToken = new eventAttendanceTokenModel({
      eventSession: eventSessionId,
      token: token.replace(/^event:/, ""),
      expiresAt,
    });

    await newToken.save();

    res.json({
      success: true,
      message: "Event attendance token generated successfully",
      token,
      expiresAt: newToken.expiresAt,
      createdAt: newToken.createdAt,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error generating event attendance token",
    });
  }
};

export const invalidateEventAttendanceToken = async (req, res) => {
  try {
    const { token } = req.body;
    const cleanToken = token.replace(/^event:/, "");
    const eventAttendanceToken = await eventAttendanceTokenModel.findOne({
      token: cleanToken,
    });

    if (!eventAttendanceToken) {
      return res.json({
        success: false,
        message: "Event attendance token not found",
      });
    }

    eventAttendanceToken.expiresAt = new Date();
    eventAttendanceToken.isInvalidated = true;
    await eventAttendanceToken.save();

    res.json({
      success: true,
      message: "Event attendance token invalidated successfully",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error invalidating event attendance token",
    });
  }
};
