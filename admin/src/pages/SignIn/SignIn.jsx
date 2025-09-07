import React, { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import "./SignIn.css";
import { toast } from "react-toastify";

const SignIn = () => {
  const { signIn, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/giangvien");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isSuccess = await signIn(username, password);

    if (isSuccess) {
      toast.success("Đăng nhập thành công");
    } else {
      toast.error("Đăng nhập thất bại");
    }
  };

  return (
    <div className="sign-in-page">
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="username">Tên đăng nhập</label>
          <input
            id="username"
            value={username}
            type="text"
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="password">Mật khẩu</label>
          <input
            id="password"
            value={password}
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit">Đăng nhập</button>
      </form>
    </div>
  );
};

export default SignIn;
