import classModel from "../models/classModel.js";
import userModel from "../models/userModel.js";
import xlsx from "xlsx";
import fs from "fs";

const getAllClasses = async (req, res) => {
  try {
    const classes = await classModel
      .find()
      .populate("lecturer")
      .populate("students");
    res.json({ success: true, data: classes });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi lấy danh sách lớp học phần" });
  }
};

const checkUnique = async (req, res) => {
  try {
    const { id, excludeId } = req.body;

    const idClass = await classModel.findOne({
      id,
      _id: { $ne: excludeId },
    });

    res.json({
      success: true,
      message: "Kiểm tra thành công",
      idExists: !!idClass,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Lỗi khi kiểm tra thông tin lớp học phần",
    });
  }
};

const createClass = async (req, res) => {
  try {
    const { id, name, lecturerId, studentIds } = req.body;

    const newClass = new classModel({
      id,
      name,
      lecturer: lecturerId,
      students: studentIds,
    });

    await newClass.save();
    res.json({
      success: true,
      message: "Lớp học phần đã được thêm thành công",
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi thêm lớp học phần" });
  }
};

const importClasses = async (req, res) => {
  const filePath = req.file?.path;

  try {
    const workbook = xlsx.readFile(filePath);
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(firstSheet);

    const newClasses = [];

    for (const item of data) {
      const classId = item["Mã lớp"];
      const className = item["Tên lớp"];
      const lecturerName = item["Giảng viên phụ trách"];
      const studentIdList = item["Danh sách mã sinh viên"];

      const existingClass = await classModel.findOne({ id: classId });
      if (existingClass) continue;

      const lecturer = await userModel.findOne({
        fullName: lecturerName,
        role: "giangvien",
      });

      const studentIds = studentIdList
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);

      const students = await userModel.find({
        id: { $in: studentIds },
        role: "sinhvien",
      });

      const newClass = {
        id: classId,
        name: className,
        lecturer: lecturer._id,
        students: students.map((student) => student._id),
      };

      newClasses.push(newClass);
    }

    if (newClasses.length > 0) {
      await classModel.insertMany(newClasses);
    }

    fs.unlinkSync(filePath);
    res.json({
      success: true,
      message: "Danh sách lớp học phần đã được thêm thành công",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Lỗi khi thêm danh sách lớp học phần từ file",
    });
  }
};

const updateClass = async (req, res) => {
  try {
    const { id, name, lecturerId, studentIds } = req.body;

    const updatedClass = await classModel.findByIdAndUpdate(
      req.params.id,
      {
        id,
        name,
        lecturer: lecturerId,
        students: studentIds,
      },
      { new: true }
    );

    res.json({
      success: true,
      message: "Lớp học phần đã được cập nhật thành công",
      data: updatedClass,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi cập nhật lớp học phần" });
  }
};

const deleteClass = async (req, res) => {
  try {
    await classModel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Lớp học phần đã được xóa thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi xóa lớp học phần" });
  }
};

const getClassesByLecturer = async (req, res) => {
  try {
    const lecturer = await userModel.findOne({ id: req.user.id });

    const classes = await classModel
      .find({ lecturer: lecturer._id })
      .populate("students");

    res.json({ success: true, data: classes });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi lấy danh sách lớp học phần" });
  }
};

const getClassesByStudent = async (req, res) => {
  try {
    const student = await userModel.findOne({ id: req.user.id });

    const classes = await classModel
      .find({ students: student._id })
      .populate("lecturer");

    res.json({ success: true, data: classes });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi lấy danh sách lớp học phần" });
  }
};

export {
  getAllClasses,
  checkUnique,
  createClass,
  importClasses,
  updateClass,
  deleteClass,
  getClassesByLecturer,
  getClassesByStudent,
};
