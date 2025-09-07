import React from "react";
import { useAuth } from "./auth/AuthContext";
import { Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./auth/PrivateRoute";
import LecturerLayout from "./layouts/LecturerLayout";
import StaffLayout from "./layouts/StaffLayout";
import SignIn from "./pages/SignIn/SignIn";
import CourseClasses from "./pages/CourseClasses/CourseClasses";
import ClassSessions from "./pages/ClassSessions/ClassSessions";
import Events from "./pages/Events/Events";
import EventSessions from "./pages/EventSessions/EventSessions";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated && user?.role === "giangvien" ? (
              <Navigate to="/lophocphan" replace />
            ) : isAuthenticated && user?.role === "nhanvien" ? (
              <Navigate to="/sukien" replace />
            ) : (
              <Navigate to="/dangnhap" replace />
            )
          }
        />

        <Route
          path="*"
          element={
            isAuthenticated && user?.role === "giangvien" ? (
              <Navigate to="/lophocphan" replace />
            ) : isAuthenticated && user?.role === "nhanvien" ? (
              <Navigate to="/sukien" replace />
            ) : (
              <Navigate to="/dangnhap" replace />
            )
          }
        />

        <Route path="/dangnhap" element={<SignIn />} />

        {isAuthenticated && user?.role === "giangvien" && (
          <>
            <Route
              path="/lophocphan"
              element={
                <PrivateRoute>
                  <LecturerLayout>
                    <CourseClasses />
                  </LecturerLayout>
                </PrivateRoute>
              }
            />

            <Route
              path="/lichgiangday"
              element={
                <PrivateRoute>
                  <LecturerLayout>
                    <ClassSessions />
                  </LecturerLayout>
                </PrivateRoute>
              }
            />
          </>
        )}

        {isAuthenticated && user?.role === "nhanvien" && (
          <>
            <Route
              path="/sukien"
              element={
                <PrivateRoute>
                  <StaffLayout>
                    <Events />
                  </StaffLayout>
                </PrivateRoute>
              }
            />

            <Route
              path="/lichsukien"
              element={
                <PrivateRoute>
                  <StaffLayout>
                    <EventSessions />
                  </StaffLayout>
                </PrivateRoute>
              }
            />
          </>
        )}
      </Routes>
    </>
  );
};

export default App;
