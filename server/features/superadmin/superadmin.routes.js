const express = require("express");
const router = express.Router();
const superadminController = require("./superadmin.controller");
const {
  verifyToken,
  requiredRole,
} = require("../../middleware/auth.middleware");

router.get(
  "/communities",
  verifyToken,
  requiredRole("superadmin"),
  superadminController.getAllCommunities,
);

router.get(
  "/users",
  verifyToken,
  requiredRole("superadmin"),
  superadminController.getAllUsers,
);

router.get(
  "/stats",
  verifyToken,
  requiredRole("superadmin"),
  superadminController.getPlatformStats,
);

module.exports = router;
