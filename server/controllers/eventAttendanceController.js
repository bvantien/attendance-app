import eventAttendanceModel from "../models/eventAttendanceModel.js";
import eventAttendanceTokenModel from "../models/eventAttendanceTokenModel.js";
import userModel from "../models/userModel.js";

const getAttendancesByEventSession = async (req, res) => {
  try {
    const { eventSessionId } = req.params;

    const attendances = await eventAttendanceModel
      .find({
        eventSession: eventSessionId,
      })
      .populate("student");

    res.json({ success: true, data: attendances });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error fetching attendances by event session",
    });
  }
};

const getAttendancesByStudent = async (req, res) => {
  try {
    const student = await userModel.findOne({ id: req.user.id });
    const { eventId } = req.params;

    const attendances = await eventAttendanceModel
      .find({ student: student._id })
      .populate({
        path: "eventSession",
        populate: { path: "event" },
      });

    const filtered = eventId
      ? attendances.filter(
          (a) =>
            a.eventSession &&
            a.eventSession.event &&
            String(a.eventSession.event._id) === String(eventId)
        )
      : attendances;

    filtered.sort((a, b) => {
      const dateA = a.eventSession?.date ? new Date(a.eventSession.date) : 0;
      const dateB = b.eventSession?.date ? new Date(b.eventSession.date) : 0;
      return dateA - dateB;
    });

    res.json({ success: true, data: filtered });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error fetching attendances by student",
    });
  }
};

const manualAttendance = async (req, res) => {
  try {
    const { studentId, eventSessionId, status, timestamp } = req.body;

    const newAttendance = new eventAttendanceModel({
      student: studentId,
      eventSession: eventSessionId,
      status,
      method: "thucong",
      timestamp: new Date(timestamp),
    });

    await newAttendance.save();
    res.json({ success: true, message: "Attendance recorded successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error recording attendance" });
  }
};

const qrAttendance = async (req, res) => {
  try {
    const { token, timestamp } = req.body;

    const student = await userModel.findOne({ id: req.user.id });

    const attendanceToken = await eventAttendanceTokenModel.findOne({ token });

    if (!attendanceToken) {
      return res.json({
        success: false,
        message: "Mã QR không hợp lệ hoặc đã hết hạn",
      });
    }

    const clientTime = new Date(timestamp).getTime();
    const createdAt = new Date(attendanceToken.createdAt).getTime();
    const expiresAt = new Date(attendanceToken.expiresAt).getTime();
    const gracePeriod = 10 * 1000;

    if (clientTime < createdAt) {
      return res.json({
        success: false,
        message: "Mã QR không hợp lệ",
      });
    }

    if (attendanceToken.isInvalidated) {
      return res.json({
        success: false,
        message: "Mã QR đã hết hạn",
      });
    }

    if (clientTime > expiresAt + gracePeriod) {
      return res.json({
        success: false,
        message: "Mã QR đã hết hạn",
      });
    }

    const existed = await eventAttendanceModel.findOne({
      student: student._id,
      eventSession: attendanceToken.eventSession,
    });

    if (existed) {
      return res.json({
        success: false,
        message: "Bạn đã điểm danh rồi",
      });
    }

    const newAttendance = new eventAttendanceModel({
      student: student._id,
      eventSession: attendanceToken.eventSession,
      status: "dunggio",
      method: "qrcode",
      timestamp: new Date(timestamp),
    });

    await newAttendance.save();

    if (req.app.get("io")) {
      req.app
        .get("io")
        .to("eventSession_" + attendanceToken.eventSession)
        .emit("attendance-updated", {
          eventSessionId: attendanceToken.eventSession,
          studentId: student._id,
        });
    }

    res.json({ success: true, message: "Điểm danh thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Điểm danh thất bại" });
  }
};

const deleteAttendance = async (req, res) => {
  try {
    const { studentId, eventSessionId } = req.body;

    await eventAttendanceModel.findOneAndDelete({
      student: studentId,
      eventSession: eventSessionId,
    });
    res.json({ success: true, message: "Attendance deleted successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error deleting attendance" });
  }
};

export {
  getAttendancesByEventSession,
  getAttendancesByStudent,
  manualAttendance,
  qrAttendance,
  deleteAttendance,
};
