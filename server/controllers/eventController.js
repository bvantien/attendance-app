import eventModel from "../models/eventModel.js";
import userModel from "../models/userModel.js";
import xlsx from "xlsx";
import fs from "fs";

const getAllEvents = async (req, res) => {
  try {
    const events = await eventModel
      .find()
      .populate("staff")
      .populate("students");
    res.json({ success: true, data: events });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi lấy danh sách sự kiện" });
  }
};

const checkUnique = async (req, res) => {
  try {
    const { id, excludeId } = req.body;

    const idEvent = await eventModel.findOne({
      id,
      _id: { $ne: excludeId },
    });

    res.json({
      success: true,
      message: "Kiểm tra thành công",
      idExists: !!idEvent,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi kiểm tra thông tin sự kiện" });
  }
};

const createEvent = async (req, res) => {
  try {
    const { id, name, staffId, studentIds } = req.body;

    const newEvent = new eventModel({
      id,
      name,
      staff: staffId,
      students: studentIds,
    });

    await newEvent.save();
    res.json({ success: true, message: "Sự kiện đã được thêm thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi thêm sự kiện" });
  }
};

const importEvents = async (req, res) => {
  const filePath = req.file?.path;

  try {
    const workbook = xlsx.readFile(filePath);
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(firstSheet);

    const newEvents = [];

    for (const item of data) {
      const eventId = item["Mã sự kiện"];
      const eventName = item["Tên sự kiện"];
      const staffName = item["Nhân viên phụ trách"];
      const studentIdList = item["Danh sách mã sinh viên"];

      const existingEvent = await eventModel.findOne({ id: eventId });
      if (existingEvent) continue;

      const staff = await userModel.findOne({
        fullName: staffName,
        role: "nhanvien",
      });

      const studentIds = studentIdList
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);

      const students = await userModel.find({
        id: { $in: studentIds },
        role: "sinhvien",
      });

      const newEvent = {
        id: eventId,
        name: eventName,
        staff: staff._id,
        students: students.map((student) => student._id),
      };

      newEvents.push(newEvent);
    }

    if (newEvents.length > 0) {
      await eventModel.insertMany(newEvents);
    }

    fs.unlinkSync(filePath);
    res.json({
      success: true,
      message: "Danh sách sự kiện đã được thêm thành công",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Lỗi khi thêm danh sách sự kiện từ file",
    });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { id, name, staffId, studentIds } = req.body;

    const updatedEvent = await eventModel.findByIdAndUpdate(
      req.params.id,
      {
        id,
        name,
        staff: staffId,
        students: studentIds,
      },
      { new: true }
    );

    res.json({
      success: true,
      message: "Sự kiện đã được cập nhật thành công",
      data: updatedEvent,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi cập nhật sự kiện" });
  }
};

const deleteEvent = async (req, res) => {
  try {
    await eventModel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Sự kiện đã được xóa thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi xóa sự kiện" });
  }
};

const getEventsByStaff = async (req, res) => {
  try {
    const staff = await userModel.findOne({ id: req.user.id });

    const events = await eventModel
      .find({ staff: staff._id })
      .populate("students");

    res.json({ success: true, data: events });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi lấy danh sách sự kiện" });
  }
};

const getEventsByStudent = async (req, res) => {
  try {
    const student = await userModel.findOne({ id: req.user.id });

    const events = await eventModel
      .find({ students: student._id })
      .populate("staff");

    res.json({ success: true, data: events });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi lấy danh sách sự kiện" });
  }
};

export {
  getAllEvents,
  checkUnique,
  createEvent,
  importEvents,
  updateEvent,
  deleteEvent,
  getEventsByStaff,
  getEventsByStudent,
};
