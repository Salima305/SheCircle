const express = require("express");
const router = express.Router();
const skillController = require("./skill.controller");
const { verifyToken } = require("../../middleware/auth.middleware");

router.post("/add", verifyToken, skillController.addSkill);
router.get("/browse", verifyToken, skillController.getSkill);
router.post(
  "/:memberId/request-help",
  verifyToken,
  skillController.requestHelp,
);
router.put(
  "/requests/:requestId",
  verifyToken,
  skillController.respondToRequest,
);
router.get("/requests", verifyToken, skillController.getRequests);
router.delete("/:skill", verifyToken, skillController.removeSkill);

module.exports = router;
