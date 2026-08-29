const express = require("express");
const router = express.Router();

const { verifyToken } = require("../../middleware/auth.middleware");
const meetingController = require("./meeting.controller");

router.post(
  "/community/:communityId",
  verifyToken,
  meetingController.scheduleMeeting,
);

router.get("/", verifyToken, meetingController.getMeetings);

router.post("/:meetingId/join", verifyToken, meetingController.joinMeeting);

module.exports = router;
