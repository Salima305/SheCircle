const express = require("express");
const router = express.Router();
const loanController = require("./loans.controller");
const { verifyToken } = require("../../middleware/auth.middleware");

router.post("/request", verifyToken, loanController.requestLoan);
router.get("/myloans", verifyToken, loanController.getMyLoans);
router.get("/pending", verifyToken, loanController.getPendingLoans);
router.put("/:loanId/review", verifyToken, loanController.reviewLoan);

module.exports = router;
