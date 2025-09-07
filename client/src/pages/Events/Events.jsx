import React, { useEffect, useState } from "react";
import "./Events.css";
import axios from "../../api/axiosInstance.js";
import EventSessionFormModal from "../../components/EventSessionFormModal/EventSessionFormModal";
import Pagination from "../../components/Pagination/Pagination";
import { AddIcon } from "../../components/Icons";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 2;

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
      const response = await axios.get("/events/by-staff");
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

  const handleCreateSession = (event) => {
    setSelectedEvent(event);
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

  return (
    <div className="events-page">
      <h2>DANH SÁCH SỰ KIỆN</h2>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Tìm kiếm theo mã hoặc tên sự kiện"
          value={searchQuery}
          onChange={handleSearchChange}
        />
      </div>

      <table>
        <thead>
          <tr>
            <th>MÃ SỰ KIỆN</th>
            <th>TÊN SỰ KIỆN</th>
            <th>SỐ LƯỢNG SINH VIÊN</th>
            <th>THAO TÁC</th>
          </tr>
        </thead>

        <tbody>
          {displayedEvents.map((event) => (
            <tr key={event._id}>
              <td>{event.id}</td>
              <td>{event.name}</td>
              <td>{event.students?.length}</td>
              <td style={{ display: "flex", justifyContent: "center" }}>
                <button
                  className="create-button"
                  onClick={() => handleCreateSession(event)}
                >
                  <AddIcon /> Tạo buổi sự kiện
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <EventSessionFormModal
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

export default Events;
