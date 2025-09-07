import React, { useEffect, useMemo, useRef, useState } from "react";
import "./AttendanceModal.css";
import axios from "../../api/axiosInstance.js";
import QRCode from "react-qr-code";
import {
  AbsentIcon,
  LateIcon,
  OnTimeIcon,
  RemoveIcon,
} from "../Icons/index.js";
import { io } from "socket.io-client";

const AttendanceModal = ({ isOpen, onClose, session, type }) => {
  const [attended, setAttended] = useState([]);
  const [qrToken, setQrToken] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [searchNotAttended, setSearchNotAttended] = useState("");
  const [searchAttended, setSearchAttended] = useState("");
  const intervalRef = useRef(null);
  const countdownRef = useRef(null);
  const socketRef = useRef(null);

  const attendanceApi =
    type === "event" ? "event-attendance" : "class-attendance";
  const tokenApi =
    type === "event" ? "event-attendance-token" : "class-attendance-token";
  const sessionIdField = type === "event" ? "eventSessionId" : "classSessionId";
  const sessionApiField = type === "event" ? "event-session" : "class-session";

  const fetchAttendances = async () => {
    try {
      const response = await axios.get(
        `/${attendanceApi}/by-${sessionApiField}/${session?._id}`
      );
      setAttended(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (isOpen) fetchAttendances();
  }, [isOpen]);

  const notAttended = useMemo(() => {
    const attendedIds = new Set(attended.map((a) => a.student._id));
    const filtered =
      session?.students.filter((s) => !attendedIds.has(s._id)) || [];
    if (!searchNotAttended) return filtered;
    return filtered.filter(
      (student) =>
        student.id.toLowerCase().includes(searchNotAttended.toLowerCase()) ||
        student.fullName.toLowerCase().includes(searchNotAttended.toLowerCase())
    );
  }, [session?.students, attended, searchNotAttended]);

  const filteredAttended = useMemo(() => {
    if (!searchAttended) return attended;
    return attended.filter(
      (item) =>
        item.student.id.toLowerCase().includes(searchAttended.toLowerCase()) ||
        item.student.fullName
          .toLowerCase()
          .includes(searchAttended.toLowerCase())
    );
  }, [attended, searchAttended]);

  const handleManualAttendance = async (studentId, status) => {
    try {
      await axios.post(`/${attendanceApi}/manual`, {
        studentId,
        [sessionIdField]: session?._id,
        status,
        timestamp: new Date().toISOString(),
      });

      await fetchAttendances();
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteAttendance = async (studentId) => {
    try {
      await axios.post(`/${attendanceApi}/delete`, {
        studentId,
        [sessionIdField]: session?._id,
      });

      await fetchAttendances();
    } catch (error) {
      console.log(error);
    }
  };

  const generateQrToken = async () => {
    try {
      const response = await axios.post(`/${tokenApi}/generate`, {
        [sessionIdField]: session?._id,
      });

      setQrToken(response.data?.token);
      setCountdown(30);
    } catch (error) {
      console.log(error);
    }
  };

  const startGenerating = () => {
    setIsGenerating(true);
    generateQrToken();

    intervalRef.current = setInterval(() => {
      generateQrToken();
    }, 30000);

    countdownRef.current = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
  };

  const stopGenerating = async () => {
    setIsGenerating(false);
    clearInterval(intervalRef.current);
    clearInterval(countdownRef.current);
    intervalRef.current = null;
    countdownRef.current = null;
    setCountdown(0);
    if (qrToken) {
      try {
        await axios.post(`/${tokenApi}/invalidate`, {
          token: qrToken,
        });
      } catch (error) {
        console.log(error);
      }
    }
    setQrToken(null);
  };

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      clearInterval(countdownRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !session?._id) return;

    if (!socketRef.current) {
      socketRef.current = io("http://localhost:3000");
    }

    socketRef.current.emit("join-session", { type, sessionId: session._id });

    const handler = (data) => {
      if (
        data.classSessionId === session._id ||
        data.eventSessionId === session._id
      ) {
        fetchAttendances();
      }
    };
    socketRef.current.on("attendance-updated", handler);

    return () => {
      socketRef.current.emit("leave-session", { type, sessionId: session._id });
      socketRef.current.off("attendance-updated", handler);
    };
  }, [isOpen, session?._id, type]);

  if (!isOpen || !session) return null;

  return (
    <div className="am-overlay">
      <div className="am-container">
        <div className="am-header">
          <h2>
            {type === "event" ? "Điểm danh sự kiện" : "Điểm danh buổi học"}
          </h2>
          <span>
            {attended.length} / {session?.students.length} sinh viên đã điểm
            danh
          </span>
        </div>

        <div className="am-content">
          <div className="am-content-group">
            <div>
              <label htmlFor="">Chưa điểm danh</label>
              <input
                type="text"
                placeholder="Tìm kiếm theo MSSV hoặc họ tên sinh viên"
                value={searchNotAttended}
                onChange={(e) => setSearchNotAttended(e.target.value)}
              />
            </div>

            <div>
              <table>
                <thead>
                  <tr>
                    <th>MSSV</th>
                    <th>HỌ TÊN</th>
                    <th>THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  {notAttended?.map((item) => (
                    <tr key={item._id}>
                      <td>{item.id}</td>
                      <td>{item.fullName}</td>
                      <td
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "10px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            lineHeight: "16px",
                          }}
                        >
                          <button
                            className="ontime-button"
                            onClick={() =>
                              handleManualAttendance(item._id, "dunggio")
                            }
                          >
                            <OnTimeIcon />
                          </button>
                          <span>Đúng giờ</span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            lineHeight: "16px",
                          }}
                        >
                          <button
                            className="late-button"
                            onClick={() =>
                              handleManualAttendance(item._id, "tre")
                            }
                          >
                            <LateIcon />
                          </button>
                          <span>Trễ</span>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            lineHeight: "16px",
                          }}
                        >
                          <button
                            className="absent-button"
                            onClick={() =>
                              handleManualAttendance(item._id, "vang")
                            }
                          >
                            <AbsentIcon />
                          </button>
                          <span>Vắng</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="am-content-group">
            <div>
              <label htmlFor="">Đã điểm danh</label>
              <input
                type="text"
                placeholder="Tìm kiếm theo MSSV hoặc họ tên sinh viên"
                value={searchAttended}
                onChange={(e) => setSearchAttended(e.target.value)}
              />
            </div>

            <div>
              <table>
                <thead>
                  <tr>
                    <th>MSSV</th>
                    <th>HỌ TÊN</th>
                    <th>TRẠNG THÁI</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttended?.map((item) => (
                    <tr key={item._id}>
                      <td>{item.student.id}</td>
                      <td>{item.student.fullName}</td>
                      <td>
                        <div
                          className={
                            item.status === "dunggio"
                              ? "ontime-tag"
                              : item.status === "tre"
                              ? "late-tag"
                              : "absent-tag"
                          }
                        >
                          {item.status === "dunggio"
                            ? "Đúng giờ"
                            : item.status === "tre"
                            ? "Trễ"
                            : "Vắng"}
                        </div>
                      </td>
                      <td>
                        <button
                          className="remove-button"
                          onClick={() =>
                            handleDeleteAttendance(item.student._id)
                          }
                        >
                          <RemoveIcon />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="am-content-group">
            <label>QR ĐIỂM DANH</label>

            <div>
              <div
                style={{
                  width: "200px",
                  height: "200px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#f9f9f9",
                  border: "1px dashed #ccc",
                  borderRadius: "8px",
                  transition: "opacity 0.3s ease",
                  opacity: isGenerating && qrToken ? 1 : 0,
                }}
              >
                <QRCode value={qrToken || "placeholder"} size={180} />
              </div>

              <p
                style={{
                  textAlign: "center",
                  fontWeight: "bold",
                  marginTop: "10px",
                }}
              >
                Mã hết hạn sau: {countdown} giây
              </p>
            </div>

            <button
              className="qr-button"
              onClick={isGenerating ? stopGenerating : startGenerating}
            >
              {isGenerating ? "Dừng tạo QR" : "Bắt đầu tạo QR"}
            </button>
          </div>
        </div>

        <div className="am-control-buttons">
          <button onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
};

export default AttendanceModal;
