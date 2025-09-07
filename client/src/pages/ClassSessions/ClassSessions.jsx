import React, { useEffect, useState } from "react";
import "./ClassSessions.css";
import axios from "../../api/axiosInstance.js";
import Pagination from "../../components/Pagination/Pagination";
import { DeleteIcon, EditIcon } from "../../components/Icons";
import ClassSessionFormModal from "../../components/ClassSessionFormModal/ClassSessionFormModal.jsx";
import AttendanceModal from "../../components/AttendanceModal/AttendanceModal.jsx";
import { toast } from "react-toastify";

const ClassSessions = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedAttendanceSession, setSelectedAttendanceSession] =
    useState(null);

  const [currentPage, setCurrentPage] = useState(1);

  const selectedClass = classes.find((cls) => cls._id === selectedClassId);

  const itemsPerPage = 5;
  const totalPages = Math.ceil(sessions.length / itemsPerPage);

  const displayedSessions = sessions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const fetchClasses = async () => {
    try {
      const response = await axios.get("/classes/by-lecturer");
      const fetchedClasses = response.data.data;
      setClasses(fetchedClasses);

      if (fetchedClasses.length > 0) {
        setSelectedClassId(fetchedClasses[0]._id);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchSessions = async () => {
    if (!selectedClassId) return;

    try {
      const response = await axios.get(`/class-sessions/${selectedClassId}`);
      setSessions(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (selectedClassId) {
      setCurrentPage(1);
      fetchSessions();
    }
  }, [selectedClassId]);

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
      const response = await axios.delete(`/class-sessions/${id}`);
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
    <div className="class-sessions-page">
      <h2>DANH SÁCH BUỔI HỌC</h2>

      <select
        value={selectedClassId}
        onChange={(e) => setSelectedClassId(e.target.value)}
      >
        {classes.map((cls) => (
          <option key={cls._id} value={cls._id}>
            {cls.name}
          </option>
        ))}
      </select>

      <table>
        <thead>
          <tr>
            <th>NGÀY DIỄN RA</th>
            <th>CA</th>
            <th>PHÒNG</th>
            <th>SỐ LƯỢNG SINH VIÊN</th>
            <th>THAO TÁC</th>
          </tr>
        </thead>

        <tbody>
          {displayedSessions.map((session) => (
            <tr key={session._id}>
              <td>{new Date(session.date).toLocaleDateString()}</td>
              <td>
                {session.shift === "ca1"
                  ? "Ca 1 (7:00 - 9:00)"
                  : session.shift === "ca2"
                  ? "Ca 2 (9:15 - 11:15)"
                  : session.shift === "ca3"
                  ? "Ca 3 (13:00 - 15:00)"
                  : session.shift === "ca4"
                  ? "Ca 4 (15:15 - 17:15)"
                  : session.shift}
              </td>
              <td>{session.room}</td>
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

      <ClassSessionFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
        cls={selectedClass}
        session={selectedSession}
      />

      <AttendanceModal
        isOpen={isAttendanceModalOpen}
        onClose={handleAttendanceModalClose}
        session={selectedAttendanceSession}
        type="class"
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

export default ClassSessions;
