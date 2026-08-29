const chatService = require("./chat.service");
const { getRoleInCommunity } = require("../community/community.service");

const getCommunityChatHistory = async (req, res, next) => {
  try {
    const communityId = req.params.communityId;
    const chats = await chatService.getCommunityChatHistory({ communityId });

    res.status(200).json({
      success: true,
      data: chats,
    });
  } catch (error) {
    next(error);
  }
};

const getPrivateChatHistory = async (req, res, next) => {
  try {
    const loggedInUserId = req.user.userId;
    const { userId: otherUserId } = req.params;

    const chats = await chatService.getPrivateChatHistory({
      loggedInUserId,
      otherUserId,
    });

    res.status(200).json({
      success: true,
      data: chats,
    });
  } catch (error) {
    next(error);
  }
};

const postAnnouncement = async (req, res, next) => {
  try {
    const communityId = req.params.communityId;
    const role = await getRoleInCommunity(req.user.userId, communityId);
    if (role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can post announcements.",
      });
    }
    const { message } = req.body;
    const chat = await chatService.postAnnouncement({
      senderId: req.user.userId,
      communityId: req.params.communityId,
      message,
    });
    req.io.to(req.params.communityId).emit("receive_message", chat);
    res.status(201).json({ success: true, data: chat });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCommunityChatHistory,
  getPrivateChatHistory,
  postAnnouncement,
};
