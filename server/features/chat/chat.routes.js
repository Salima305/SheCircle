const express = require("express");
const router = express.Router();

const chatController = require("./chat.controller");
const { verifyToken } = require("../../middleware/auth.middleware");

router.get(
  "/community/:communityId",
  verifyToken,
  chatController.getCommunityChatHistory,
);
router.get(
  "/private/:userId",
  verifyToken,
  chatController.getPrivateChatHistory,
);

router.post(
  "/announcement/:communityId",
  verifyToken,
  chatController.postAnnouncement,
);

module.exports = router;
