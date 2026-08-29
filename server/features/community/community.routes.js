const express = require("express");
const router = express.Router();
const communityController = require("./community.controller");
const {
  verifyToken,
  requiredRole,
} = require("../../middleware/auth.middleware");

router.post("/create", verifyToken, communityController.createCommunity);
router.get("/search", verifyToken, communityController.searchCommunities);
router.post("/join-request", verifyToken, communityController.sendJoinRequest);

router.put(
  "/join-requests/:requestId",
  verifyToken,

  communityController.respondToJoinRequest,
);
router.get(
  "/join-requests/:communityId",
  verifyToken,

  communityController.getPendingJoinRequests,
);

router.get(
  "/my-communities",
  verifyToken,
  communityController.getMyCommunities,
);

router.get("/joined", verifyToken, communityController.getJoinedCommunities);
router.get(
  "/:communityId/members",
  verifyToken,
  communityController.getCommunityMembers,
);

router.get(
  "/mycommunity/:communityId",
  verifyToken,
  communityController.getCommunityById,
);

router.get(
  "/:communityId/my-role",
  verifyToken,
  communityController.getRoleInCommunity,
);

module.exports = router;
