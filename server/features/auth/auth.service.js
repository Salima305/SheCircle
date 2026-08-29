const User = require("./user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const communityService = require("../community/community.service");

const registerUser = async (data) => {
  const { name, email, password, confirmPassword } = data;
  if (password !== confirmPassword) {
    throw new Error("Password doesn't match");
  }

  const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

  if (!passwordRegex.test(password)) {
    throw new Error(
      "Password must be at least 8 characters long and contain at least one uppercase letter and one number.",
    );
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("Email is already registered.");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: "unassigned",
  });

  return user;
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid email or password.");
  }

  const token = jwt.sign(
    { userId: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  return { user, token };
};

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  return user;
};

const updateProfile = async (userId, updates) => {
  const user = await User.findByIdAndUpdate(userId, updates, { new: true });

  return user;
};
module.exports = { registerUser, loginUser, getProfile, updateProfile };
