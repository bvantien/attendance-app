import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";

dotenv.config();

export const signIn = (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.json({
      success: false,
      message: "Username and password are required",
    });
  }

  if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign({ username }, process.env.JWT_SECRET);
    res.json({ success: true, token });
  } else {
    res.json({ success: false, message: "Invalid username or password" });
  }
};

export const signInUser = async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res.json({
        success: false,
        message: "Vui lòng điền đầy đủ thông tin đăng nhập",
      });
    }

    const user = await userModel.findOne({
      $or: [{ id: username }, { email: username }],
    });

    if (!user) {
      return res.json({
        success: false,
        message: "Người dùng không tồn tại",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.json({
        success: false,
        message: "Mật khẩu không chính xác",
      });
    }

    if (user.role === "sinhvien") {
      return res.json({
        success: false,
        message: "Chỉ giảng viên và nhân viên mới có thể đăng nhập",
      });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Đã xảy ra lỗi khi đăng nhập" });
  }
};

export const signInStudent = async (req, res) => {
  const { username, password } = req.body;

  try {
    if (!username || !password) {
      return res.json({
        success: false,
        message: "Vui lòng điền đầy đủ thông tin đăng nhập",
      });
    }

    const user = await userModel.findOne({
      $or: [{ id: username }, { email: username }],
    });

    if (!user) {
      return res.json({
        success: false,
        message: "Người dùng không tồn tại",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.json({
        success: false,
        message: "Mật khẩu không chính xác",
      });
    }

    if (user.role !== "sinhvien") {
      return res.json({
        success: false,
        message: "Chỉ sinh viên mới có thể đăng nhập",
      });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Đã xảy ra lỗi khi đăng nhập" });
  }
};

export const changePassword = async (req, res) => {
  try {
    const user = await userModel.findOne({ id: req.user.id });

    if (!user) {
      return res.json({ success: false, message: "Người dùng không tồn tại" });
    }

    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin",
      });
    }

    if (oldPassword === newPassword) {
      return res.json({
        success: false,
        message: "Mật khẩu mới không được trùng với mật khẩu cũ",
      });
    }

    if (newPassword.length < 6) {
      return res.json({
        success: false,
        message: "Mật khẩu mới phải có ít nhất 6 ký tự",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.json({
        success: false,
        message: "Mật khẩu mới và xác nhận không khớp",
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.json({ success: false, message: "Mật khẩu cũ không đúng" });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();
    res.json({ success: true, message: "Đổi mật khẩu thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Đổi mật khẩu thất bại" });
  }
};
