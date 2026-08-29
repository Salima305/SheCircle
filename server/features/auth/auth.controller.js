const authService = require("./auth.service");

const register = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully.",
      data: {
        userId: result._id,
        role: result.role,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Registration failed.",
      data: null,
    });
  }
};

const login = async (req, res) => {
  try {
    const result = await authService.loginUser(req.body);
    return res.status(200).json({
      success: true,
      message: "Login successful",
      token: result.token,
      data: {
        userId: result.user._id,
        role: result.user.role,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Login failed.",
      data: null,
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await authService.getProfile(req.user.userId);
    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        age: user.age,
        gender: user.gender,
        role: user.role,

        address: user.address,
        occupation: user.occupation,
        bio: user.bio,
        skills: user.skills,
        joinedDate: user.createdAt,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch profile.",
      data: null,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const updates = {
      name: req.body.name,
      phone: req.body.phone,
      age: req.body.age,
      gender: req.body.gender,
      occupation: req.body.occupation,
      address: req.body.address,
      bio: req.body.bio,
      skills: req.body.skills,
    };

    const user = await authService.updateProfile(req.user.userId, updates);
    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        age: user.age,
        gender: user.gender,
        address: user.address,
        occupation: user.occupation,
        bio: user.bio,
        skills: user.skills,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update profile.",
      data: null,
    });
  }
};

const logout = async (req, res) => {
  return res
    .status(200)
    .json({ success: true, message: "Logout successful.", data: null });
};
module.exports = { register, login, getProfile, updateProfile, logout };
