import classSessionModel from "../models/classSessionModel.js";

const createClassSession = async (req, res) => {
  try {
    const { classId, date, shift, startTime, endTime, room, studentIds } =
      req.body;

    const newClassSession = new classSessionModel({
      class: classId,
      date,
      shift,
      startTime,
      endTime,
      room,
      students: studentIds,
    });

    await newClassSession.save();
    res.json({ success: true, message: "Buổi học đã được tạo thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi tạo buổi học" });
  }
};

const getClassSessionsByClass = async (req, res) => {
  try {
    const { classId } = req.params;

    const classSessions = await classSessionModel
      .find({ class: classId })
      .populate("students")
      .sort({ date: 1 });

    res.json({ success: true, data: classSessions });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Lỗi khi lấy danh sách buổi học",
    });
  }
};

const updateClassSession = async (req, res) => {
  try {
    const { date, shift, startTime, endTime, room, studentIds } = req.body;

    const updatedClassSession = await classSessionModel.findByIdAndUpdate(
      req.params.id,
      {
        date,
        shift,
        startTime,
        endTime,
        room,
        students: studentIds,
      },
      { new: true }
    );

    res.json({
      success: true,
      message: "Buổi học đã được cập nhật thành công",
      data: updatedClassSession,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi cập nhật buổi học" });
  }
};

const deleteClassSession = async (req, res) => {
  try {
    await classSessionModel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Buổi học đã được xóa thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi xóa buổi học" });
  }
};

export {
  createClassSession,
  getClassSessionsByClass,
  updateClassSession,
  deleteClassSession,
};
