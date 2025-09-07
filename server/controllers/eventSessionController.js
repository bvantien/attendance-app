import eventSessionModel from "../models/eventSessionModel.js";

const createEventSession = async (req, res) => {
  try {
    const {
      eventId,
      date,
      startTime,
      endTime,
      location,
      description,
      studentIds,
    } = req.body;

    const newEventSession = new eventSessionModel({
      event: eventId,
      date,
      startTime,
      endTime,
      location,
      description,
      students: studentIds,
    });

    await newEventSession.save();
    res.json({ success: true, message: "Buổi sự kiện đã được tạo thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi tạo buổi sự kiện" });
  }
};

const getEventSessionsByEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const eventSessions = await eventSessionModel
      .find({ event: eventId })
      .populate("students")
      .sort({ date: 1 });

    res.json({ success: true, data: eventSessions });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Lỗi khi lấy danh sách buổi sự kiện",
    });
  }
};

const updateEventSession = async (req, res) => {
  try {
    const { date, startTime, endTime, location, description, studentIds } =
      req.body;

    const updatedEventSession = await eventSessionModel.findByIdAndUpdate(
      req.params.id,
      {
        date,
        startTime,
        endTime,
        location,
        description,
        students: studentIds,
      },
      { new: true }
    );

    res.json({
      success: true,
      message: "Buổi sự kiện đã được cập nhật thành công",
      data: updatedEventSession,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi cập nhật buổi sự kiện" });
  }
};

const deleteEventSession = async (req, res) => {
  try {
    await eventSessionModel.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Buổi sự kiện đã được xóa thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi xóa buổi sự kiện" });
  }
};

export {
  createEventSession,
  getEventSessionsByEvent,
  updateEventSession,
  deleteEventSession,
};
