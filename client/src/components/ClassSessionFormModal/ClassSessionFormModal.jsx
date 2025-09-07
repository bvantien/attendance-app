import React, { useEffect, useState } from "react";
import "./ClassSessionFormModal.css";
import axios from "../../api/axiosInstance.js";
import { toast } from "react-toastify";

const shifts = [
  { label: "Ca 1 (7:00 - 9:00)", value: "ca1", start: "07:00", end: "09:00" },
  { label: "Ca 2 (9:15 - 11:15)", value: "ca2", start: "09:15", end: "11:15" },
  { label: "Ca 3 (13:00 - 15:00)", value: "ca3", start: "13:00", end: "15:00" },
  { label: "Ca 4 (15:15 - 17:15)", value: "ca4", start: "15:15", end: "17:15" },
];

const ClassSessionFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  cls,
  session,
}) => {
  const [data, setData] = useState({ date: "", shift: "", room: "" });
  const [initialData, setInitialData] = useState(null);

  useEffect(() => {
    if (cls && isOpen) {
      if (session) {
        const sessionData = {
          date: session.date?.slice(0, 10) || "",
          shift: session.shift || "",
          room: session.room || "",
        };
        setData(sessionData);
        setInitialData(sessionData);
      } else {
        setData({ date: "", shift: "", room: "" });
        setInitialData(null);
      }
    }
  }, [cls, session, isOpen]);

  const isValidForm = () => {
    if (!data.date || !data.shift || !data.room) return false;
    if (session)
      return (
        data.date !== initialData.date ||
        data.shift !== initialData.shift ||
        data.room !== initialData.room
      );
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidForm()) return;

    try {
      const selectedShift = shifts.find((shift) => shift.value === data.shift);

      const payload = {
        classId: cls._id,
        date: data.date,
        shift: data.shift,
        startTime: selectedShift.start,
        endTime: selectedShift.end,
        room: data.room,
        studentIds: cls.students?.map((student) => student._id) || [],
      };

      if (session) {
        const response = await axios.put(
          `/class-sessions/${session._id}`,
          payload
        );
        toast.success(response.data.message);
      } else {
        const response = await axios.post("/class-sessions", payload);
        toast.success(response.data.message);
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.log(error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="csfm-overlay">
      <div className="csfm-container">
        <h2>{cls.name}</h2>

        <form onSubmit={handleSubmit} className="csfm-form">
          <div className="csfm-form-group">
            <div>
              <label htmlFor="date">Ngày diễn ra</label>
              <input
                type="date"
                id="date"
                name="date"
                value={data.date}
                onChange={(e) => setData({ ...data, date: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="shift">Ca</label>
              <select
                id="shift"
                name="shift"
                value={data.shift}
                onChange={(e) => setData({ ...data, shift: e.target.value })}
                required
              >
                <option value="">Chọn ca</option>
                {shifts.map((shift) => (
                  <option key={shift.value} value={shift.value}>
                    {shift.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="room">Phòng</label>
              <input
                type="text"
                id="room"
                name="room"
                value={data.room}
                onChange={(e) => setData({ ...data, room: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="csfm-control-buttons">
            <button type="button" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" disabled={!isValidForm()}>
              {session ? "Cập nhật" : "Tạo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassSessionFormModal;
