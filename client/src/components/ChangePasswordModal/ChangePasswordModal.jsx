import React, { useState } from "react";
import "./ChangePasswordModal.css";
import axios from "../../api/axiosInstance";
import { toast } from "react-toastify";

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [data, setData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const isValidForm = () => {
    if (!data.oldPassword || !data.newPassword || !data.confirmPassword) {
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidForm()) return;

    try {
      const response = await axios.post("/auth/change-password", data);

      if (!response.data.success) {
        toast.error(response.data.message);
        return;
      }

      onClose();
      setData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      toast.success(response.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="cpm-overlay">
      <div className="cpm-container">
        <h2>Đổi mật khẩu</h2>

        <form onSubmit={handleSubmit} className="cpm-form">
          <div>
            <label>Mật khẩu cũ</label>
            <input
              type="password"
              value={data.oldPassword}
              onChange={(e) =>
                setData({ ...data, oldPassword: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label>Mật khẩu mới</label>
            <input
              type="password"
              value={data.newPassword}
              onChange={(e) =>
                setData({ ...data, newPassword: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label>Xác nhận mật khẩu mới</label>
            <input
              type="password"
              value={data.confirmPassword}
              onChange={(e) =>
                setData({ ...data, confirmPassword: e.target.value })
              }
              required
            />
          </div>

          <div>
            <button
              type="button"
              onClick={() => {
                onClose();
                setData({
                  oldPassword: "",
                  newPassword: "",
                  confirmPassword: "",
                });
              }}
            >
              Hủy
            </button>
            <button type="submit" disabled={!isValidForm()}>
              Đổi mật khẩu
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordModal;
