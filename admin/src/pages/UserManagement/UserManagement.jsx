import React, { useEffect, useState } from "react";
import "./UserManagement.css";
import { useParams } from "react-router-dom";
import axios from "../../api/axiosInstance.js";
import ActionBar from "../../components/ActionBar/ActionBar";
import UserFormModal from "../../components/UserFormModal/UserFormModal";
import Pagination from "../../components/Pagination/Pagination";
import { DeleteIcon, EditIcon } from "../../components/Icons";
import { toast } from "react-toastify";

const UserManagement = () => {
  const { role } = useParams();

  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const filteredUsers = searchQuery
    ? users.filter((user) => {
        return (
          user.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.fullName.toLowerCase().includes(searchQuery.toLowerCase())
        );
      })
    : users;

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const displayedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`/users?role=${role}`);
      setUsers(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchUsers();
  }, [role]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleAdd = () => {
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  const handleSuccess = async () => {
    await fetchUsers();
    handleModalClose();
  };

  const getPlaceholderByRole = (role) => {
    switch (role) {
      case "giangvien":
        return "Tìm kiếm theo MSGV hoặc họ tên giảng viên";
      case "sinhvien":
        return "Tìm kiếm theo MSSV hoặc họ tên sinh viên";
      case "nhanvien":
        return "Tìm kiếm theo MSNV hoặc họ tên nhân viên";
      default:
        return "Tìm kiếm...";
    }
  };

  const getAddButtonLabelByRole = (role) => {
    switch (role) {
      case "giangvien":
        return "Thêm giảng viên";
      case "sinhvien":
        return "Thêm sinh viên";
      case "nhanvien":
        return "Thêm nhân viên";
      default:
        return "Thêm mới";
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await axios.delete(`/users/${id}`);
      fetchUsers();
      toast.success(response.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  const handleImportUsers = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        `/users/importUsers?role=${role}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      fetchUsers();
      toast.success(response.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="user-management-page">
      <h2>
        DANH SÁCH{" "}
        {role === "giangvien"
          ? "GIẢNG VIÊN"
          : role === "sinhvien"
          ? "SINH VIÊN"
          : "NHÂN VIÊN TỔ CHỨC SỰ KIỆN"}
      </h2>

      <ActionBar
        searchPlaceholder={getPlaceholderByRole(role)}
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        onAddClick={handleAdd}
        addButtonLabel={getAddButtonLabelByRole(role)}
        onImportFile={handleImportUsers}
      />

      <table>
        <thead>
          <tr>
            <th>
              {" "}
              {role === "giangvien"
                ? "MSGV"
                : role === "sinhvien"
                ? "MSSV"
                : "MSNV"}
            </th>
            <th>HỌ TÊN</th>
            <th>EMAIL</th>
            <th>THAO TÁC</th>
          </tr>
        </thead>

        <tbody>
          {displayedUsers.map((user) => (
            <tr key={user._id}>
              <td>{user.id}</td>
              <td>{user.fullName}</td>
              <td>{user.email}</td>
              <td>
                <button
                  className="edit-button"
                  onClick={() => handleEdit(user)}
                >
                  <EditIcon />
                </button>

                <button
                  className="delete-button"
                  onClick={() => handleDelete(user._id)}
                >
                  <DeleteIcon />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <UserFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
        role={role}
        user={selectedUser}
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

export default UserManagement;
