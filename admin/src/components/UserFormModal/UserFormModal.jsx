import React, { useEffect, useState } from "react";
import "./UserFormModal.css";
import axios from "../../api/axiosInstance.js";
import { toast } from "react-toastify";

const UserFormModal = ({ isOpen, onClose, onSuccess, role, user }) => {
  const [data, setData] = useState({
    id: "",
    fullName: "",
    email: "",
    password: "",
  });

  const [initialData, setInitialData] = useState(data);
  const [errors, setErrors] = useState({ id: "", email: "" });

  useEffect(() => {
    const resetData = user
      ? {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          password: "",
        }
      : { id: "", fullName: "", email: "", password: "" };

    setData(resetData);
    setInitialData(resetData);
    setErrors({ id: "", email: "" });
  }, [user, role, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prevData) => ({ ...prevData, [name]: value }));

    if (errors[name]) {
      setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
    }
  };

  const validateUnique = async () => {
    try {
      const response = await axios.post("/users/check-unique", {
        id: data.id,
        email: data.email,
        excludeId: user?._id || null,
      });

      const newErrors = {};

      if (response.data.idExists)
        newErrors.id = `${
          role === "giangvien" ? "MSGV" : role === "sinhvien" ? "MSSV" : "MSNV"
        } đã tồn tại`;

      if (response.data.emailExists) newErrors.email = "Email đã tồn tại";

      setErrors((prevErrors) => ({ ...prevErrors, ...newErrors }));
      return Object.keys(newErrors).length === 0;
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  const hasChanges = () => {
    return (
      data.id !== initialData.id ||
      data.fullName !== initialData.fullName ||
      data.email !== initialData.email ||
      (user && data.password)
    );
  };

  const isValidForm = () => {
    if (!data.id || !data.fullName || !data.email) return false;
    if (user) return hasChanges();
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidForm()) return;

    const isValid = await validateUnique();
    if (!isValid) return;

    const userData = {
      id: data.id,
      fullName: data.fullName,
      email: data.email,
      role,
      ...(user && data.password ? { password: data.password } : {}),
    };

    try {
      if (user) {
        const response = await axios.put(`/users/${user._id}`, userData);
        toast.success(response.data.message);
      } else {
        const response = await axios.post("/users", userData);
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
    <div className="ufm-overlay">
      <div className="ufm-container">
        <h2>
          {user ? "Chỉnh sửa" : "Thêm"}{" "}
          {role === "giangvien"
            ? "giảng viên"
            : role === "sinhvien"
            ? "sinh viên"
            : "nhân viên tổ chức sự kiện"}
        </h2>

        <form onSubmit={handleSubmit} className="ufm-form">
          <div>
            <label htmlFor="id">
              {" "}
              {role === "giangvien"
                ? "MSGV"
                : role === "sinhvien"
                ? "MSSV"
                : "MSNV"}
            </label>
            <input
              type="text"
              id="id"
              name="id"
              value={data.id}
              onChange={handleChange}
              required
            />
            {errors.id && <span className="error-text">{errors.id}</span>}
          </div>

          <div>
            <label htmlFor="fullName">Họ tên</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={data.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={data.email}
              onChange={handleChange}
              required
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          {user && (
            <div>
              <label htmlFor="password">Mật khẩu mới</label>
              <input
                type="password"
                id="password"
                name="password"
                value={data.password}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="ufm-control-buttons">
            <button type="button" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" disabled={!isValidForm()}>
              {user ? "Cập nhật" : "Thêm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;
