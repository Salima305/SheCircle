const superadminSevice = require("./superadmin.service");

const getAllCommunities = async (req, res) => {
  try {
    const community = await superadminSevice.getAllCommunities();
    return res.status(200).json({
      success: true,
      message: "Communities fetched successfully.",
      data: community,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch communities.",
      data: null,
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await superadminService.getAllUsers();
    res
      .status(200)
      .json({
        success: true,
        message: "Users fetched successfully.",
        data: users,
      });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getPlatformStats = async (req, res) => {
  try {
    const result = await superadminSevice.getPlatformStats();
    return res.status(200).json({
      success: true,
      message: "Stats fetched successfully.",
      data: {
        totalCommunities: result.totalCommunities,
        totalUsers: result.totalUsers,
        totalActiveChitCycles: 0,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to fetch the data.",
      data: null,
    });
  }
};

module.exports = { getAllCommunities, getAllUsers, getPlatformStats };
