import { createContext, useContext, useState } from "react";
import axios from "../api/axiosInstance.js";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  const signIn = async (username, password) => {
    try {
      const response = await axios.post("/auth/sign-in", {
        username,
        password,
      });

      const token = response.data.token;

      if (token) {
        localStorage.setItem("token", token);
        setToken(token);
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.log(error);
      return false;
    }
  };

  const signOut = () => {
    setToken("");
    localStorage.removeItem("token");
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ token, signIn, signOut, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
