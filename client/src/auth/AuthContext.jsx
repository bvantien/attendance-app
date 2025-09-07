import { createContext, useContext, useEffect, useState } from "react";
import axios from "../api/axiosInstance.js";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const response = await axios.get("/users/me");
      setUser(response.data.user);
    } catch (error) {
      console.log("Không thể lấy thông tin người dùng:", error);
      signOut();
    } finally {
      setIsAuthLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      if (token) {
        fetchUser();
      } else {
        setIsAuthLoading(false);
      }
    }
  }, [token, user]);

  const signIn = async (username, password) => {
    try {
      const response = await axios.post("/auth/user-sign-in", {
        username,
        password,
      });

      const { token, user, message } = response.data;

      if (token && user) {
        localStorage.setItem("token", token);
        setToken(token);
        setUser(user);
        return { success: true };
      }

      return { success: false, message: message || "Đăng nhập thất bại" };
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  const signOut = () => {
    setToken("");
    setUser(null);
    localStorage.removeItem("token");
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{ token, user, signIn, signOut, isAuthenticated, isAuthLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
