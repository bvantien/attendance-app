import React, { useEffect, useState } from "react";
import "./ClassManagement.css";
import axios from "../../api/axiosInstance.js";
import ActionBar from "../../components/ActionBar/ActionBar";
import ClassFormModal from "../../components/ClassFormModal/ClassFormModal";
import Pagination from "../../components/Pagination/Pagination";
import { DeleteIcon, EditIcon } from "../../components/Icons";
import { toast } from "react-toastify";

const ClassManagement = () => {
  const [classes, setClasses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const filteredClasses = searchQuery
    ? classes.filter((cls) => {
        return (
          cls.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          cls.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
      })
    : classes;

  const totalPages = Math.ceil(filteredClasses.length / itemsPerPage);

  const displayedClasses = filteredClasses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const fetchClasses = async () => {
    try {
      const response = await axios.get("/classes");
      setClasses(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchClasses();
  }, []);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleAdd = () => {
    setSelectedClass(null);
    setIsModalOpen(true);
  };

  const handleEdit = (cls) => {
    setSelectedClass(cls);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedClass(null);
  };

  const handleSuccess = async () => {
    await fetchClasses();
    handleModalClose();
  };

  const handleDelete = async (id) => {
    try {
      const response = await axios.delete(`/classes/${id}`);
      fetchClasses();
      toast.success(response.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  const handleImportClasses = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("/classes/importClasses", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      fetchClasses();
      toast.success(response.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="class-management-page">
      <h2>DANH SÁCH LỚP HỌC PHẦN</h2>

      <ActionBar
        searchPlaceholder="Tìm kiếm theo mã lớp hoặc tên lớp"
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        onAddClick={handleAdd}
        addButtonLabel="Thêm lớp học phần"
        onImportFile={handleImportClasses}
      />

      <table>
        <thead>
          <tr>
            <th>MÃ LỚP</th>
            <th>TÊN LỚP</th>
            <th>GIẢNG VIÊN PHỤ TRÁCH</th>
            <th>SỐ LƯỢNG SINH VIÊN</th>
            <th>THAO TÁC</th>
          </tr>
        </thead>

        <tbody>
          {displayedClasses.map((cls) => (
            <tr key={cls._id}>
              <td>{cls.id}</td>
              <td>{cls.name}</td>
              <td>{cls.lecturer?.fullName}</td>
              <td>{cls.students?.length}</td>
              <td>
                <button
                  className="edit-button"
                  onClick={() => {
                    handleEdit(cls);
                  }}
                >
                  <EditIcon />
                </button>
                <button
                  className="delete-button"
                  onClick={() => {
                    handleDelete(cls._id);
                  }}
                >
                  <DeleteIcon />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ClassFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
        cls={selectedClass}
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

export default ClassManagement;
