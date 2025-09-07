import React, { useEffect, useState } from "react";
import "./EventManagement.css";
import axios from "../../api/axiosInstance.js";
import ActionBar from "../../components/ActionBar/ActionBar";
import EventFormModal from "../../components/EventFormModal/EventFormModal";
import Pagination from "../../components/Pagination/Pagination";
import { DeleteIcon, EditIcon } from "../../components/Icons";
import { toast } from "react-toastify";

const EventManagement = () => {
  const [events, setEvents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  const filteredEvents = searchQuery
    ? events.filter((event) => {
        return (
          event.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
      })
    : events;

  const totalPages = Math.ceil(filteredEvents.length / itemsPerPage);

  const displayedEvents = filteredEvents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const fetchEvents = async () => {
    try {
      const response = await axios.get("/events");
      setEvents(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchEvents();
  }, []);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleAdd = () => {
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const handleEdit = (cls) => {
    setSelectedEvent(cls);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedEvent(null);
  };

  const handleSuccess = async () => {
    await fetchEvents();
    handleModalClose();
  };

  const handleDelete = async (id) => {
    try {
      const response = await axios.delete(`/events/${id}`);
      fetchEvents();
      toast.success(response.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  const handleImportEvents = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("/events/importEvents", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      fetchEvents();
      toast.success(response.data.message);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="event-management-page">
      <h2>DANH SÁCH SỰ KIỆN</h2>

      <ActionBar
        searchPlaceholder="Tìm kiếm theo mã sự kiện hoặc tên sự kiện"
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        onAddClick={handleAdd}
        addButtonLabel="Thêm sự kiện"
        onImportFile={handleImportEvents}
      />

      <table>
        <thead>
          <tr>
            <th>MÃ SỰ KIỆN</th>
            <th>TÊN SỰ KIỆN</th>
            <th>NHÂN VIÊN PHỤ TRÁCH</th>
            <th>SỐ LƯỢNG SINH VIÊN</th>
            <th>THAO TÁC</th>
          </tr>
        </thead>

        <tbody>
          {displayedEvents.map((event) => (
            <tr key={event._id}>
              <td>{event.id}</td>
              <td>{event.name}</td>
              <td>{event.staff?.fullName}</td>
              <td>{event.students?.length}</td>
              <td>
                <button
                  className="edit-button"
                  onClick={() => {
                    handleEdit(event);
                  }}
                >
                  <EditIcon />
                </button>
                <button
                  className="delete-button"
                  onClick={() => {
                    handleDelete(event._id);
                  }}
                >
                  <DeleteIcon />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <EventFormModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
        event={selectedEvent}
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

export default EventManagement;
