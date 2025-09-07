import React, { useEffect, useState } from "react";
import "./CourseClasses.css";
import axios from "../../api/axiosInstance.js";
import ClassSessionFormModal from "../../components/ClassSessionFormModal/ClassSessionFormModal";
import Pagination from "../../components/Pagination/Pagination";
import { AddIcon } from "../../components/Icons";

const CourseClasses = () => {
  const [classes, setClasses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 2;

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
      const response = await axios.get("/classes/by-lecturer");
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

  const handleCreateSession = (cls) => {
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

  return (
    <div className="course-classes-page">
      <h2>DANH SÁCH LỚP HỌC PHẦN</h2>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Tìm kiếm theo mã hoặc tên lớp"
          value={searchQuery}
          onChange={handleSearchChange}
        />
      </div>

      <table>
        <thead>
          <tr>
            <th>MÃ LỚP</th>
            <th>TÊN LỚP</th>
            <th>SỐ LƯỢNG SINH VIÊN</th>
            <th>THAO TÁC</th>
          </tr>
        </thead>

        <tbody>
          {displayedClasses.map((cls) => (
            <tr key={cls._id}>
              <td>{cls.id}</td>
              <td>{cls.name}</td>
              <td>{cls.students?.length}</td>
              <td style={{ display: "flex", justifyContent: "center" }}>
                <button
                  className="create-button"
                  onClick={() => handleCreateSession(cls)}
                >
                  <AddIcon /> Tạo buổi học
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

export default CourseClasses;
