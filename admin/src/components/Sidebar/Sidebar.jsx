import "./Sidebar.css";
import { NavLink, useNavigate } from "react-router-dom";
import { ListIcon, SignOutIcon } from "../Icons";
import { useAuth } from "../../auth/AuthContext";
import { toast } from "react-toastify";

const Sidebar = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate("/dangnhap");
    toast.success("Đăng xuất thành công");
  };

  return (
    <div className="sidebar">
      <h2>ADMIN PANEL</h2>

      <ul>
        <li>
          <NavLink to="/giangvien">
            <ListIcon />
            <span>GIẢNG VIÊN</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/sinhvien">
            <ListIcon />
            <span>SINH VIÊN</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/nhanvien">
            <ListIcon />
            <span>NHÂN VIÊN TỔ CHỨC SỰ KIỆN</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/lophocphan">
            <ListIcon />
            <span>LỚP HỌC PHẦN</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/sukien">
            <ListIcon />
            <span>SỰ KIỆN</span>
          </NavLink>
        </li>
        <li>
          <div onClick={handleSignOut}>
            <SignOutIcon />
            <span>ĐĂNG XUẤT</span>
          </div>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
