import React, { useEffect, useState } from "react";
import "./EventFormModal.css";
import axios from "../../api/axiosInstance.js";
import { AddIcon, RemoveIcon } from "../Icons";
import { toast } from "react-toastify";

const EventFormModal = ({ isOpen, onClose, onSuccess, event }) => {
  const [data, setData] = useState({
    id: "",
    name: "",
    staffId: "",
    studentIds: [],
  });

  const [staff, setStaff] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [initialData, setInitialData] = useState(data);
  const [idError, setIdError] = useState("");
  const [searchAvailable, setSearchAvailable] = useState("");
  const [searchInEvent, setSearchInEvent] = useState("");

  useEffect(() => {
    const resetData = event
      ? {
          id: event.id,
          name: event.name,
          staffId: event.staff?._id,
          studentIds: event.students?.map((student) => student._id),
        }
      : { id: "", name: "", staffId: "", studentIds: [] };

    setData(resetData);
    setInitialData(resetData);
    setIdError("");
    fetchData();
  }, [event, isOpen]);

  const fetchData = async () => {
    try {
      const [staffRes, studentsRes] = await Promise.all([
        axios.get("/users?role=nhanvien"),
        axios.get("/users?role=sinhvien"),
      ]);

      setStaff(staffRes.data.data);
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

  const studentsInEvent = allStudents.filter((student) =>
    data.studentIds.includes(student._id)
  );

  const filteredStudentsInEvent = searchInEvent
    ? studentsInEvent.filter((student) => {
        return (
          student.id.toLowerCase().includes(searchInEvent.toLowerCase()) ||
          student.fullName.toLowerCase().includes(searchInEvent.toLowerCase())
        );
      })
    : studentsInEvent;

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
      const response = await axios.post("/events/check-unique", {
        id: data.id,
        excludeId: event?._id || null,
      });

      if (response.data.idExists) {
        setIdError("Mã sự kiện đã tồn tại");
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
      data.staffId !== initialData.staffId ||
      !areArraysEqual(data.studentIds, initialData.studentIds)
    );
  };

  const isValidForm = () => {
    if (!data.id || !data.name || !data.staffId) return false;
    if (data.studentIds.length === 0) return false;
    if (event) return hasChanges();
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isValidForm()) return;

    const isValid = await validateUnique();
    if (!isValid) return;

    try {
      if (event) {
        const response = await axios.put(`/events/${event._id}`, data);
        toast.success(response.data.message);
      } else {
        const response = await axios.post("/events", data);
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
    <div className="efm-overlay">
      <div className="efm-container">
        <h2>{event ? "Chỉnh sửa" : "Thêm"} sự kiện</h2>

        <form onSubmit={handleSubmit} className="efm-form">
          <div className="efm-form-group">
            <div>
              <label htmlFor="id">Mã sự kiện</label>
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
              <label htmlFor="name">Tên sự kiện</label>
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
              <label>Nhân viên phụ trách</label>
              <select
                name="staffId"
                value={data.staffId}
                onChange={handleChange}
                required
              >
                <option value="">Chọn nhân viên</option>
                {staff.map((staff) => (
                  <option key={staff._id} value={staff._id}>
                    {staff.fullName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="efm-form-group">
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
                  value={searchInEvent}
                  onChange={(e) => setSearchInEvent(e.target.value)}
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
                    {filteredStudentsInEvent.map((student) => (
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

          <div className="efm-control-buttons">
            <button type="button" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" disabled={!isValidForm()}>
              {event ? "Cập nhật" : "Thêm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventFormModal;
