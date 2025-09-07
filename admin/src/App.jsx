import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import PrivateRoute from "./auth/PrivateRoute.jsx";
import SignIn from "./pages/SignIn/SignIn.jsx";
import UserManagement from "./pages/UserManagement/UserManagement.jsx";
import ClassManagement from "./pages/ClassManagement/ClassManagement.jsx";
import EventManagement from "./pages/EventManagement/EventManagement.jsx";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Navigate to="/giangvien" replace />
            ) : (
              <Navigate to="/dangnhap" replace />
            )
          }
        />

        <Route
          path="*"
          element={
            isAuthenticated ? (
              <Navigate to="/giangvien" replace />
            ) : (
              <Navigate to="/dangnhap" replace />
            )
          }
        />

        <Route path="/dangnhap" element={<SignIn />} />

        <Route
          path="/:role"
          element={
            <PrivateRoute>
              <MainLayout>
                <UserManagement />
              </MainLayout>
            </PrivateRoute>
          }
        />

        <Route
          path="/lophocphan"
          element={
            <PrivateRoute>
              <MainLayout>
                <ClassManagement />
              </MainLayout>
            </PrivateRoute>
          }
        />

        <Route
          path="/sukien"
          element={
            <PrivateRoute>
              <MainLayout>
                <EventManagement />
              </MainLayout>
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
