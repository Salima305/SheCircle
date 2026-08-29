const User = require("../auth/user.model");
const Community = require("../community/community.model");
const superadminController = require("./superadmin.controller");

const getAllCommunities = async () => {
  const community = await Community.find();
  return community;
};

const getAllUsers = async () => {
  const users = await User.find().select("-password");
  return users;
};

const getPlatformStats = async () => {
  const totalCommunities = await Community.countDocuments();
  const totalUsers = await User.countDocuments();
  // const totalActiveChitCycles = await ChitCycle.countDocuments();
  return {
    totalCommunities,
    totalUsers,
    totalActiveChitCycles: 0,
  };
};

module.exports = { getAllCommunities, getAllUsers, getPlatformStats };
