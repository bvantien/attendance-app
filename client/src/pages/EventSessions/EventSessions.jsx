import React, { useEffect, useState } from "react";
import "./EventSessions.css";
import axios from "../../api/axiosInstance.js";
import Pagination from "../../components/Pagination/Pagination";
import { DeleteIcon, EditIcon } from "../../components/Icons";
import EventSessionFormModal from "../../components/EventSessionFormModal/EventSessionFormModal.jsx";
import AttendanceModal from "../../components/AttendanceModal/AttendanceModal.jsx";
import { toast } from "react-toastify";

const EventSessions = () => {
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedAttendanceSession, setSelectedAttendanceSession] =
    useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  const selectedEvent = events.find((event) => event._id === selectedEventId);

  const itemsPerPage = 5;
  const totalPages = Math.ceil(sessions.length / itemsPerPage);

  const displayedSessions = sessions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const fetchEvents = async () => {
    try {
      const response = await axios.get("/events/by-staff");
      const fetchedEvents = response.data.data;
      setEvents(fetchedEvents);

      if (fetchedEvents.length > 0) {
        setSelectedEventId(fetchedEvents[0]._id);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchSessions = async () => {
    if (!selectedEventId) return;

    try {
      const response = await axios.get(`/event-sessions/${selectedEventId}`);
      setSessions(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      setCurrentPage(1);
      fetchSessions();
    }
  }, [selectedEventId]);

  const handleEdit = (session) => {
    setSelectedSession(session);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedSession(null);
  };

  const handleSuccess = async () => {
    await fetchSessions();
    handleModalClose();
  };

  const handleDelete = async (id) => {
    try {
      const response = await axios.delete(`/event-sessions/${id}`);
      fetchSessions();
      toast.success(response.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAttendanceModalOpen = (session) => {
    setSelectedAttendanceSession(session);
    setIsAttendanceModalOpen(true);
  };

  const handleAttendanceModalClose = () => {
    setIsAttendanceModalOpen(false);
    setSelectedAttendanceSession(null);
  };

  return (
    <div className="event-sessions-page">
      <h2>DANH SÁCH BUỔI SỰ KIỆN</h2>

      <select
        value={selectedEventId}
        onChange={(e) => setSelectedEventId(e.target.value)}
      >
        {events.map((event) => (
          <option key={event._id} value={event._id}>
            {event.name}
          </option>
        ))}
      </select>

      <table>
        <thead>
          <tr>
            <th>NGÀY DIỄN RA</th>
            <th>THỜI GIAN DIỄN RA</th>
            <th>ĐỊA ĐIỂM</th>
            <th>SỐ LƯỢNG SINH VIÊN</th>
            <th>THAO TÁC</th>
          </tr>
        </thead>

        <tbody>
          {displayedSessions.map((session) => (
            <tr key={session._id}>
              <td>{new Date(session.date).toLocaleDateString()}</td>
              <td>
                {session.startTime} - {session.endTime}
              </td>
              <td style={{ width: "350px" }}>{session.location}</td>
              <td>{session.students?.length}</td>
              <td
                style={{
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <button
                  className="edit-button"
                  onClick={() => {
                    handleEdit(session);
                  }}
                >
                  <EditIcon />
                </button>
                <button
                  className="delete-button"
                  onClick={() => {
                    handleDelete(session._id);
                  }}
                >
                  <DeleteIcon />
                </button>
                <button
                  className="attendance-button"
                  onClick={() => handleAttendanceModalOpen(session)}
                >
                  Điểm danh
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <EventSessionFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
        event={selectedEvent}
        session={selectedSession}
      />

      <AttendanceModal
        isOpen={isAttendanceModalOpen}
        onClose={handleAttendanceModalClose}
        session={selectedAttendanceSession}
        type="event"
      />

      {totalPages > 1 && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};

export default EventSessions;
