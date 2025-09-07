import React, { useEffect, useState } from "react";
import "./ClassFormModal.css";
import axios from "../../api/axiosInstance.js";
import { AddIcon, RemoveIcon } from "../Icons";
import { toast } from "react-toastify";

const ClassFormModal = ({ isOpen, onClose, onSuccess, cls }) => {
  const [data, setData] = useState({
    id: "",
    name: "",
    lecturerId: "",
    studentIds: [],
  });

  const [lecturers, setLecturers] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [initialData, setInitialData] = useState(data);
  const [idError, setIdError] = useState("");
  const [searchAvailable, setSearchAvailable] = useState("");
  const [searchInClass, setSearchInClass] = useState("");

  useEffect(() => {
    const resetData = cls
      ? {
          id: cls.id,
          name: cls.name,
          lecturerId: cls.lecturer?._id,
          studentIds: cls.students?.map((student) => student._id) || [],
        }
      : { id: "", name: "", lecturerId: "", studentIds: [] };

    setData(resetData);
    setInitialData(resetData);
    setIdError("");
    fetchData();
  }, [cls, isOpen]);

  const fetchData = async () => {
    try {
      const [lecturersRes, studentsRes] = await Promise.all([
        axios.get("/users?role=giangvien"),
        axios.get("/users?role=sinhvien"),
      ]);

      setLecturers(lecturersRes.data.data);
      setAllStudents(studentsRes.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const availableStudents = allStudents.filter(
    (student) => !data.studentIds.includes(student._id)
  );

  const filteredAvailableStudents = searchAvailable
    ? availableStudents.filter((student) => {
        return (
          student.id.toLowerCase().includes(searchAvailable.toLowerCase()) ||
          student.fullName.toLowerCase().includes(searchAvailable.toLowerCase())
        );
      })
    : availableStudents;

  const studentsInClass = allStudents.filter((student) =>
    data.studentIds.includes(student._id)
  );

  const filteredStudentsInClass = searchInClass
    ? studentsInClass.filter((student) => {
        return (
          student.id.toLowerCase().includes(searchInClass.toLowerCase()) ||
          student.fullName.toLowerCase().includes(searchInClass.toLowerCase())
        );
      })
    : studentsInClass;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setData((prevData) => ({ ...prevData, [name]: value }));

    if (name === "id" && idError) {
      setIdError("");
    }
  };

  const handleAddStudent = (id) => {
    setData((prevData) => ({
      ...prevData,
      studentIds: [...prevData.studentIds, id],
    }));
  };

  const handleRemoveStudent = (id) => {
    setData((prevData) => ({
      ...prevData,
      studentIds: prevData.studentIds.filter((studentId) => studentId !== id),
    }));
  };

  const validateUnique = async () => {
    try {
      const response = await axios.post("/classes/check-unique", {
        id: data.id,
        excludeId: cls?._id || null,
      });

      if (response.data.idExists) {
        setIdError("Mã lớp đã tồn tại");
        return false;
      }

      setIdError("");
      return true;
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  const areArraysEqual = (arr1, arr2) => {
    if (arr1.length !== arr2.length) return false;
    const sortedArr1 = [...arr1].sort();
    const sortedArr2 = [...arr2].sort();
    return sortedArr1.every((value, index) => value === sortedArr2[index]);
  };

  const hasChanges = () => {
    return (
      data.id !== initialData.id ||
      data.name !== initialData.name ||
      data.lecturerId !== initialData.lecturerId ||
      !areArraysEqual(data.studentIds, initialData.studentIds)
    );
  };

  const isValidForm = () => {
    if (!data.id || !data.name || !data.lecturerId) return false;
    if (data.studentIds.length === 0) return false;
    if (cls) return hasChanges();
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidForm()) return;

    const isValid = await validateUnique();
    if (!isValid) return;

    try {
      if (cls) {
        const response = await axios.put(`/classes/${cls._id}`, data);
        toast.success(response.data.message);
      } else {
        const response = await axios.post("/classes", data);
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
    <div className="cfm-overlay">
      <div className="cfm-container">
        <h2>{cls ? "Chỉnh sửa" : "Thêm"} lớp học phần</h2>

        <form onSubmit={handleSubmit} className="cfm-form">
          <div className="cfm-form-group">
            <div>
              <label htmlFor="id">Mã lớp</label>
              <input
                type="text"
                id="id"
                name="id"
                value={data.id}
                onChange={handleChange}
                required
              />
              {idError && <span className="error-text">{idError}</span>}
            </div>

            <div>
              <label htmlFor="name">Tên lớp</label>
              <input
                type="text"
                id="name"
                name="name"
                value={data.name}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Giảng viên phụ trách</label>
              <select
                name="lecturerId"
                value={data.lecturerId}
                onChange={handleChange}
                required
              >
                <option value="">Chọn giảng viên</option>
                {lecturers.map((lecturer) => (
                  <option key={lecturer._id} value={lecturer._id}>
                    {lecturer.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="cfm-form-group">
            <div>
              <div>
                <label htmlFor="">Tất cả sinh viên</label>
                <input
                  type="text"
                  placeholder="Tìm kiếm theo MSSV hoặc họ tên sinh viên"
                  value={searchAvailable}
                  onChange={(e) => setSearchAvailable(e.target.value)}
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
                    {filteredAvailableStudents.map((student) => (
                      <tr key={student._id}>
                        <td>{student.id}</td>
                        <td>{student.fullName}</td>
                        <td
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <button
                            type="button"
                            className="add-button"
                            onClick={() => handleAddStudent(student._id)}
                          >
                            <AddIcon />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <div>
                <label htmlFor="">Sinh viên trong lớp</label>
                <input
                  type="text"
                  placeholder="Tìm kiếm theo MSSV hoặc họ tên sinh viên"
                  value={searchInClass}
                  onChange={(e) => setSearchInClass(e.target.value)}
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
                    {filteredStudentsInClass.map((student) => (
                      <tr key={student._id}>
                        <td>{student.id}</td>
                        <td>{student.fullName}</td>
                        <td
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <button
                            type="button"
                            className="remove-button"
                            onClick={() => handleRemoveStudent(student._id)}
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
          </div>

          <div className="cfm-control-buttons">
            <button type="button" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" disabled={!isValidForm()}>
              {cls ? "Cập nhật" : "Thêm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClassFormModal;
