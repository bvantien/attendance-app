import LoadingSpinner from "../components/LoadingSpinner/LoadingSpinner";
import { useAuth } from "./AuthContext";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/dangnhap" replace />;

  if (!user) return <LoadingSpinner />;

  return children;
};

export default PrivateRoute;
