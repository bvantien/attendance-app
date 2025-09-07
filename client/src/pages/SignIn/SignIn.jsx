import React, { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthContext";
import { useNavigate } from "react-router-dom";
import "./SignIn.css";
import LoadingSpinner from "../../components/LoadingSpinner/LoadingSpinner";
import { toast } from "react-toastify";

const SignIn = () => {
  const { signIn, isAuthenticated, user, isAuthLoading } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (isAuthenticated && user?.role === "giangvien") {
      navigate("/lophocphan", { replace: true });
    } else if (isAuthenticated && user?.role === "nhanvien") {
      navigate("/sukien", { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await signIn(username, password);

    if (!result.success) {
      toast.error(result.message);
    } else {
      toast.success("Đăng nhập thành công");
    }
  };

  if (isAuthLoading || isAuthenticated) return <LoadingSpinner />;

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
            placeholder="MSGV/MSNV hoặc email"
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
