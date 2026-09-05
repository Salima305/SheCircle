const communityService = require("./community.service");

const createCommunity = async (req, res) => {
  try {
    const community = await communityService.createCommunity({
      name: req.body.name,
      area: req.body.area,
      description: req.body.description,
      adminId: req.user.userId,
    });
    res.status(201).json({
      success: true,
      message: "Community created successfully.",
      data: {
        communityId: community._id,
        name: community.name,
        area: community.area,
      },
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const searchCommunities = async (req, res) => {
  try {
    const communities = await communityService.searchCommunities(
      req.query.search,
      req.user.userId,
    );
    res.status(200).json({
      success: true,
      message: "Communities fetched successfully.",
      data: communities,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const sendJoinRequest = async (req, res) => {
  try {
    const request = await communityService.sendJoinRequest(
      req.user.userId,
      req.body.communityId,
    );
    res
      .status(201)
      .json({ success: true, message: "Join request sent.", data: request });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const respondToJoinRequest = async (req, res) => {
  try {
    if (!["approved", "rejected"].includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'approved' or 'rejected'.",
        data: null,
      });
    }

    await communityService.canRespondToJoinRequest(
      req.user.userId,
      req.params.requestId,
    );

    const request = await communityService.respondToJoinRequest(
      req.params.requestId,
      req.body.status,
    );
    res.status(200).json({
      success: true,
      message: "Join request updated successfully.",
      data: null,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getPendingJoinRequests = async (req, res) => {
  try {
    const communityId = req.params.communityId;

    await communityService.canManageCommunity(req.user.userId, communityId);

    const requests = await communityService.getPendingJoinRequests(communityId);

    res.status(200).json({
      success: true,
      message: "Join requests fetched successfully.",
      data: requests,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getCommunityById = async (req, res, next) => {
  try {
    const communityId = req.params.communityId;
    const community = await communityService.getCommunityById(
      req.params.communityId,
    );
    res.status(200).json({ success: true, data: community });
  } catch (error) {
    next(error);
  }
};

const getMyCommunities = async (req, res) => {
  try {
    const communities = await communityService.getMyCommunities(
      req.user.userId,
    );

    return res.status(200).json({
      success: true,
      message: "Communities fetched successfully",
      data: communities,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getJoinedCommunities = async (req, res) => {
  try {
    const communities = await communityService.getJoinedCommunities(
      req.user.userId,
    );
    return res.status(200).json({
      success: true,
      message: "Communities fetched successfully",
      data: communities,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getCommunityMembers = async (req, res) => {
  try {
    const { communityId } = req.params;
    const members = await communityService.getCommunityMembers(communityId);

    res.status(200).json({ success: true, data: members });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getRoleInCommunity = async (req, res) => {
  try {
    const { communityId } = req.params;
    const userId = req.user.userId;
    const role = await communityService.getRoleInCommunity(userId, communityId);
    res.status(200).json({ success: true, data: role });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createCommunity,
  searchCommunities,
  sendJoinRequest,
  respondToJoinRequest,
  getPendingJoinRequests,
  getCommunityById,
  getMyCommunities,
  getJoinedCommunities,
  getCommunityMembers,
  getRoleInCommunity,
};
