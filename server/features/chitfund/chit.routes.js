const express = require("express");
const router = express.Router();
const chitController = require("./chit.controller");
const { verifyToken } = require("../../middleware/auth.middleware");

router.post("/:communityId/create", verifyToken, chitController.createChitFund);
router.put("/:cycleId/reveal", verifyToken, chitController.revealWinner);
router.post(
  "/:cycleId/payment-request",
  verifyToken,
  chitController.createPaymentRequest,
);
router.get("/:cycleId/status", verifyToken, chitController.getStatus);
router.get("/:communityId/cycles", verifyToken, chitController.getAllCycle);
router.post(
  "/:communityId/:cycleId/join",
  verifyToken,
  chitController.joinChitFund,
);
router.put(
  "/:cycleId/payment/approve",
  verifyToken,
  chitController.approvePayment,
);

module.exports = router;
