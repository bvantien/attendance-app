import React, { useEffect, useState } from "react";
import "./EventSessionFormModal.css";
import axios from "../../api/axiosInstance.js";
import { toast } from "react-toastify";

const EventSessionFormModal = ({
  isOpen,
  onClose,
  onSuccess,
  event,
  session,
}) => {
  const [data, setData] = useState({
    date: "",
    startTime: "",
    endTime: "",
    location: "",
    description: "",
  });
  const [initialData, setInitialData] = useState(null);

  useEffect(() => {
    if (event && isOpen) {
      if (session) {
        const sessionData = {
          date: session.date?.slice(0, 10) || "",
          startTime: session.startTime || "",
          endTime: session.endTime || "",
          location: session.location || "",
          description: session.description || "",
        };
        setData(sessionData);
        setInitialData(sessionData);
      } else {
        setData({
          date: "",
          startTime: "",
          endTime: "",
          location: "",
          description: "",
        });
        setInitialData(null);
      }
    }
  }, [event, session, isOpen]);

  const isValidForm = () => {
    if (
      !data.date ||
      !data.startTime ||
      !data.endTime ||
      !data.location ||
      !data.description
    )
      return false;
    if (session)
      return (
        data.date !== initialData.date ||
        data.startTime !== initialData.startTime ||
        data.endTime !== initialData.endTime ||
        data.location !== initialData.location ||
        data.description !== initialData.description
      );
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidForm()) return;

    try {
      const payload = {
        eventId: event._id,
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        location: data.location,
        description: data.description,
        studentIds: event.students?.map((student) => student._id) || [],
      };

      if (session) {
        const response = await axios.put(
          `/event-sessions/${session._id}`,
          payload
        );
        toast.success(response.data.message);
      } else {
        const response = await axios.post("/event-sessions", payload);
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
    <div className="esfm-overlay">
      <div className="esfm-container">
        <h2>{event.name}</h2>

        <form onSubmit={handleSubmit} className="esfm-form">
          <div className="esfm-form-group">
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
              <label htmlFor="">Thời gian diễn ra</label>
              <div
                style={{ display: "flex", gap: "10px", alignItems: "center" }}
              >
                <input
                  type="text"
                  placeholder="00:00"
                  value={data.startTime}
                  onChange={(e) =>
                    setData({ ...data, startTime: e.target.value })
                  }
                />
                -
                <input
                  type="text"
                  placeholder="24:00"
                  value={data.endTime}
                  onChange={(e) =>
                    setData({ ...data, endTime: e.target.value })
                  }
                />
              </div>
            </div>

            <div>
              <label htmlFor="location">Địa điểm</label>
              <input
                type="text"
                id="location"
                name="location"
                value={data.location}
                onChange={(e) => setData({ ...data, location: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="description">Mô tả</label>
              <textarea
                id="description"
                name="description"
                rows="10"
                value={data.description}
                onChange={(e) =>
                  setData({ ...data, description: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div className="esfm-control-buttons">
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

export default EventSessionFormModal;
