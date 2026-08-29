const express = require("express");

const router = express.Router();
const voteController = require("./vote.controller");
const {
  verifyToken,
  requiredRole,
} = require("../../middleware/auth.middleware");

router.get(
  "/communities/:communityId/polls",
  verifyToken,
  voteController.getPolls,
);
router.post(
  "/communities/:communityId/polls",
  verifyToken,
  voteController.createVote,
);
router.post("/polls/:pollId/vote", verifyToken, voteController.castVote);
router.get(
  "/polls/:pollId/results",
  verifyToken,
  voteController.getPollResults,
);

module.exports = router;
