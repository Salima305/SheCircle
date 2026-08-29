const express = require("express");
const router = express.Router();
const skillListController = require("./skillList.controller");
const {
  verifyToken,
  requiredRole,
} = require("../../../middleware/auth.middleware");

router.get("/", verifyToken, skillListController.getSkills);
router.post(
  "/",
  verifyToken,
  requiredRole("superadmin"),
  skillListController.createSkill,
);

module.exports = router;
