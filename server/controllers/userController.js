import userModel from "../models/userModel.js";
import xlsx from "xlsx";
import fs from "fs";
import bcrypt from "bcrypt";

const getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const users = await userModel.find(role ? { role } : {});
    res.json({ success: true, data: users });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi lấy danh sách người dùng" });
  }
};

const checkUnique = async (req, res) => {
  try {
    const { id, email, excludeId } = req.body;

    const [idUser, emailUser] = await Promise.all([
      userModel.findOne({ id, _id: { $ne: excludeId } }),
      userModel.findOne({ email, _id: { $ne: excludeId } }),
    ]);

    res.json({
      success: true,
      message: "Kiểm tra hoàn tất",
      idExists: !!idUser,
      emailExists: !!emailUser,
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Lỗi khi kiểm tra thông tin người dùng",
    });
  }
};

const createUser = async (req, res) => {
  try {
    const { id, fullName, email, role } = req.body;
    const hashedPassword = await bcrypt.hash("123456", 10);

    const newUser = new userModel({
      id,
      fullName,
      email,
      role,
      password: hashedPassword,
    });

    await newUser.save();
    res.json({
      success: true,
      message:
        role === "giangvien"
          ? "Giảng viên đã được thêm thành công"
          : role === "sinhvien"
          ? "Sinh viên đã được thêm thành công"
          : "Nhân viên đã được thêm thành công",
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi thêm người dùng" });
  }
};

const importUsers = async (req, res) => {
  const filePath = req.file?.path;
  const { role } = req.query;

  try {
    const workbook = xlsx.readFile(filePath);
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = xlsx.utils.sheet_to_json(firstSheet);

    const newUsers = [];

    for (const item of data) {
      const hashedPassword = await bcrypt.hash("123456", 10);

      const newUser = {
        id: item.MSGV || item.MSSV || item.MSNV,
        fullName: item["Họ tên"],
        email: item.Email,
        role,
        password: hashedPassword,
      };

      const existingUser = await userModel.findOne({
        $or: [{ id: newUser.id }, { email: newUser.email }],
      });

      if (existingUser) {
        continue;
      }

      newUsers.push(newUser);
    }

    if (newUsers.length > 0) {
      await userModel.insertMany(newUsers);
    }

    fs.unlinkSync(filePath);
    res.json({
      success: true,
      message:
        role === "giangvien"
          ? "Danh sách giảng viên đã được thêm thành công"
          : role === "sinhvien"
          ? "Danh sách sinh viên đã được thêm thành công"
          : "Danh sách nhân viên đã được thêm thành công",
    });
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Lỗi khi thêm danh sách người dùng từ file",
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id, fullName, email, role, password } = req.body;
    let updateData = { id, fullName, email, role };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await userModel.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json({
      success: true,
      message:
        role === "giangvien"
          ? "Giảng viên đã được cập nhật thành công"
          : role === "sinhvien"
          ? "Sinh viên đã được cập nhật thành công"
          : "Nhân viên đã được cập nhật thành công",
      data: updatedUser,
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi cập nhật người dùng" });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await userModel.findById(req.params.id);
    await userModel.findByIdAndDelete(req.params.id);
    res.json({
      success: true,
      message:
        user.role === "giangvien"
          ? "Giảng viên đã được xóa thành công"
          : user.role === "sinhvien"
          ? "Sinh viên đã được xóa thành công"
          : "Nhân viên đã được xóa thành công",
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi khi xóa người dùng" });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await userModel.findOne({ id: req.user.id });

    if (!user) {
      return res.json({
        success: false,
        message: "Người dùng không tồn tại",
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Lỗi máy chủ" });
  }
};

export {
  getUsers,
  checkUnique,
  createUser,
  importUsers,
  updateUser,
  deleteUser,
  getMe,
};
