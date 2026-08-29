const membersService = require("./members.service");

const getAllMembers = async (req, res) => {
  try {
    const members = await membersService.getAllMembers(req.params.communityId);
    res.status(200).json({
      success: true,
      message: "Members fetched successfully.",
      data: members,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const searchMembers = async (req, res) => {
  try {
    const members = await membersService.searchMembers(
      req.user.communityId,
      req.query.q,
    );
    res.status(200).json({
      success: true,
      message: "Search results fetched successfully.",
      data: members,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const removeMember = async (req, res) => {
  try {
    const { communityId, memberId } = req.params;
    const adminId = req.user.userId;
    await membersService.removeMember(adminId, communityId, memberId);
    res.status(200).json({
      success: true,
      message: "Member removed successfully.",
      data: null,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

module.exports = { getAllMembers, searchMembers, removeMember };
