import instance from "../utils/axiosInstance";

export const submitClassAttendance = async (
  qrData: string,
  timestamp: string
) => {
  const res = await instance.post("/class-attendance/qr", {
    token: qrData,
    timestamp,
  });
  return res.data;
};

export const getClassAttendanceHistory = async (classId: string) => {
  const res = await instance.get(`/class-attendance/by-student/${classId}`);
  return res.data.data;
};

export const submitEventAttendance = async (
  qrData: string,
  timestamp: string
) => {
  const res = await instance.post("/event-attendance/qr", {
    token: qrData,
    timestamp,
  });
  return res.data;
};

export const getEventAttendanceHistory = async (eventId: string) => {
  const res = await instance.get(`/event-attendance/by-student/${eventId}`);
  return res.data.data;
};
