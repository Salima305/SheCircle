const express = require("express");
const router = express.Router();
const membersController = require("./member.controller");
const {
  verifyToken,
  requiredRole,
} = require("../../middleware/auth.middleware");

router.get("/:communityId", verifyToken, membersController.getAllMembers);
router.get("/search", verifyToken, membersController.searchMembers);
router.delete(
  "/:communityId/:memberId",
  verifyToken,

  membersController.removeMember,
);

module.exports = router;
