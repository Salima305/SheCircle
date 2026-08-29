const User = require("../auth/user.model");
const { getRoleInCommunity } = require("../community/community.service");

const getAllMembers = async (communityId) => {
  const members = await User.find({
    communityIds: communityId,
  }).select("-password");
  return members;
};

const searchMembers = async (communityId, query) => {
  const members = await User.find({
    communityIds: communityId,

    $or: [
      {
        name: { $regex: query, $options: "i" },
      },
      { skills: { $regex: query, $options: "i" } },
      { occupation: { $regex: query, $options: "i" } },
    ],
  }).select("-password");
  return members;
};

const removeMember = async (adminId, communityId, memberId) => {
  const member = await User.findById(memberId);
  if (!member) {
    throw new Error("Member not found");
  }

  const role = await getRoleInCommunity(adminId, communityId);
  if (role !== "admin") {
    throw new Error("Only the  admin can perform  this action.");
  }
  await User.findByIdAndUpdate(memberId, {
    $pull: { communityIds: communityId },
  });
  return member;
};

module.exports = { getAllMembers, searchMembers, removeMember };
