import "./Sidebar.css";
import { NavLink, useNavigate } from "react-router-dom";
import { ListIcon, SignOutIcon, UserIcon } from "../Icons";
import { useAuth } from "../../auth/AuthContext";
import ChangePasswordModal from "../ChangePasswordModal/ChangePasswordModal";
import { useState } from "react";
import { toast } from "react-toastify";

const Sidebar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = () => {
    signOut();
    navigate("/dangnhap");
    toast.success("Đăng xuất thành công");
  };

  return (
    <div className="sidebar">
      <div className="sidebar-user">
        <UserIcon />

        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user?.fullName}</div>
          <div className="sidebar-user-email">{user?.email}</div>
        </div>
      </div>

      <ul>
        {user?.role === "giangvien" && (
          <>
            <li>
              <NavLink to="/lophocphan">
                <ListIcon />
                <span>LỚP HỌC PHẦN</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/lichgiangday">
                <ListIcon />
                <span>LỊCH GIẢNG DẠY</span>
              </NavLink>
            </li>
          </>
        )}

        {user?.role === "nhanvien" && (
          <>
            <li>
              <NavLink to="/sukien">
                <ListIcon />
                <span>SỰ KIỆN</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/lichsukien">
                <ListIcon />
                <span>LỊCH SỰ KIỆN</span>
              </NavLink>
            </li>
          </>
        )}

        <li>
          <div onClick={() => setIsOpen(true)}>
            <ListIcon />
            <span>ĐỔI MẬT KHẨU</span>
          </div>
        </li>

        <li>
          <div onClick={handleSignOut}>
            <SignOutIcon />
            <span>ĐĂNG XUẤT</span>
          </div>
        </li>
      </ul>

      <ChangePasswordModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
};

export default Sidebar;
