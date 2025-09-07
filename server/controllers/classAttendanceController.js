import classAttendanceModel from "../models/classAttendanceModel.js";
import classAttendanceTokenModel from "../models/classAttendanceTokenModel.js";
import userModel from "../models/userModel.js";

const getAttendancesByClassSession = async (req, res) => {
  try {
    const { classSessionId } = req.params;

    const attendances = await classAttendanceModel
      .find({
        classSession: classSessionId,
      })
      .populate("student");

    res.json({ success: true, data: attendances });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error fetching attendances by class session",
    });
  }
};

const getAttendancesByStudent = async (req, res) => {
  try {
    const student = await userModel.findOne({ id: req.user.id });
    const { classId } = req.params;

    const attendances = await classAttendanceModel
      .find({ student: student._id })
      .populate({
        path: "classSession",
        populate: { path: "class" },
      });

    const filtered = classId
      ? attendances.filter(
          (a) =>
            a.classSession &&
            a.classSession.class &&
            String(a.classSession.class._id) === String(classId)
        )
      : attendances;

    filtered.sort((a, b) => {
      const dateA = a.classSession?.date ? new Date(a.classSession.date) : 0;
      const dateB = b.classSession?.date ? new Date(b.classSession.date) : 0;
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
    const { studentId, classSessionId, status, timestamp } = req.body;

    const newAttendance = new classAttendanceModel({
      student: studentId,
      classSession: classSessionId,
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

    const attendanceToken = await classAttendanceTokenModel.findOne({ token });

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

    const existed = await classAttendanceModel.findOne({
      student: student._id,
      classSession: attendanceToken.classSession,
    });

    if (existed) {
      return res.json({
        success: false,
        message: "Bạn đã điểm danh rồi",
      });
    }

    const newAttendance = new classAttendanceModel({
      student: student._id,
      classSession: attendanceToken.classSession,
      status: "dunggio",
      method: "qrcode",
      timestamp: new Date(timestamp),
    });

    await newAttendance.save();

    if (req.app.get("io")) {
      req.app
        .get("io")
        .to("classSession_" + attendanceToken.classSession)
        .emit("attendance-updated", {
          classSessionId: attendanceToken.classSession,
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
    const { studentId, classSessionId } = req.body;

    await classAttendanceModel.findOneAndDelete({
      student: studentId,
      classSession: classSessionId,
    });
    res.json({ success: true, message: "Attendance deleted successfully" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error deleting attendance" });
  }
};

export {
  getAttendancesByClassSession,
  getAttendancesByStudent,
  manualAttendance,
  qrAttendance,
  deleteAttendance,
};
