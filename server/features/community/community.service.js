const Community = require("./community.model");
const JoinRequest = require("./joinrequest.model");
const User = require("../auth/user.model");

const getRoleInCommunity = async (userId, communityId) => {
  const community = await Community.findById(communityId);

  if (!community) {
    throw new Error("Community not found");
  }

  if (community.adminId.toString() === userId.toString()) {
    return "admin";
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const joined = user.communityIds.some(
    (id) => id.toString() === communityId.toString(),
  );

  if (joined) {
    return "member";
  }

  return "none";
};

const createCommunity = async ({ name, area, description, adminId }) => {
  const existingCommunity = await Community.findOne({
    name,
    area,
  });

  if (existingCommunity) {
    throw new Error("A community with this name already exists in this area.");
  }

  const community = await Community.create({
    name,
    area,
    description,
    adminId,
  });
  await User.findByIdAndUpdate(adminId, {
    role: "admin",
    $addToSet: {
      communityIds: community._id,
    },
  });
  return community;
};

const searchCommunities = async (search, userId) => {
  const communities = await Community.find({
    $or: [
      { name: { $regex: search, $options: "i" } },
      { area: { $regex: search, $options: "i" } },
    ],
  });

  const user = await User.findById(userId).select("communityIds");

  if (!user) {
    throw new Error("User not found");
  }

  const communityIds = communities.map((community) => community._id);

  const pendingRequests = await JoinRequest.find({
    userId,
    communityId: { $in: communityIds },
    status: "pending",
  }).select("communityId");

  const pendingCommunityIds = new Set(
    pendingRequests.map((request) => request.communityId.toString()),
  );

  return communities.map((community) => {
    const communityId = community._id.toString();

    let joinStatus = "none";

    if (user.communityIds.some((id) => id.toString() === communityId)) {
      joinStatus = "joined";
    } else if (pendingCommunityIds.has(communityId)) {
      joinStatus = "pending";
    }

    return {
      ...community.toObject(),
      joinStatus,
    };
  });
};

const sendJoinRequest = async (userId, communityId) => {
  const user = await User.findById(userId);

  const alreadyJoined = user.communityIds.some(
    (id) => id.toString() === communityId,
  );

  if (alreadyJoined) {
    throw new Error("Already joined");
  }

  const existing = await JoinRequest.findOne({
    userId,
    communityId,
    status: "pending",
  });

  if (existing) {
    throw new Error("You already have a pending request for this community.");
  }

  const request = await JoinRequest.create({
    userId,
    communityId,
  });

  return request;
};

const canRespondToJoinRequest = async (userId, requestId) => {
  const request = await JoinRequest.findById(requestId);
  if (!request) {
    throw new Error("Join request not found");
  }

  const role = await getRoleInCommunity(userId, request.communityId);
  if (role !== "admin") {
    throw new Error("Only the community admin can respond to this request.");
  }

  return request;
};

const respondToJoinRequest = async (requestId, status) => {
  const request = await JoinRequest.findOneAndUpdate(
    { _id: requestId, status: "pending" },
    { status },
    { new: true },
  );

  if (!request) {
    throw new Error("This join request has already been processed.");
  }

  if (status === "approved") {
    await User.findByIdAndUpdate(request.userId, {
      role: "member",
      $addToSet: {
        communityIds: request.communityId,
      },
    });
  }
  return request;
};

const getPendingJoinRequests = async (communityId) => {
  const requests = await JoinRequest.find({
    communityId,
    status: "pending",
  }).populate("userId", "name email");
  return requests;
};

const canManageCommunity = async (userId, communityId) => {
  const role = await getRoleInCommunity(userId, communityId);
  if (role !== "admin") {
    throw new Error("Only the community admin can perform this action.");
  }
};

const getCommunityById = async (id) => {
  return await Community.findById(id).select("name area");
};

const getMyCommunities = async (userId) => {
  const communities = await Community.find({ adminId: userId })
    .select("name area description  createdAt")
    .sort({ createdAt: -1 });
  return communities;
};

const getJoinedCommunities = async (userId) => {
  const user = await User.findById(userId).populate(
    "communityIds",
    "name area description",
  );

  return [...user.communityIds].reverse();
};

const getCommunityMembers = async (communityId) => {
  const community = await Community.findById(communityId).select("adminId");

  if (!community) {
    throw new Error("Community not found");
  }

  const members = await User.find({
    communityIds: communityId,
  }).select("name email");

  return members.map((member) => ({
    ...member.toObject(),
    role:
      member._id.toString() === community.adminId.toString()
        ? "admin"
        : "member",
  }));
};

module.exports = {
  createCommunity,
  searchCommunities,
  sendJoinRequest,
  respondToJoinRequest,
  getPendingJoinRequests,
  getMyCommunities,
  getCommunityById,
  getRoleInCommunity,
  canRespondToJoinRequest,
  canManageCommunity,
  getJoinedCommunities,
  getCommunityMembers,
};
