import axios from "axios";
import instance from "../utils/axiosInstance";

const API_BASE_URL = "http://172.16.0.163:3000/api";

export const signInStudent = async (username: string, password: string) => {
  const res = await axios.post(`${API_BASE_URL}/auth/student-sign-in`, {
    username,
    password,
  });

  return res.data;
};

export const changePassword = async (
  oldPassword: string,
  newPassword: string,
  confirmPassword: string
) => {
  const res = await instance.post("/auth/change-password", {
    oldPassword,
    newPassword,
    confirmPassword,
  });
  return res.data;
};
