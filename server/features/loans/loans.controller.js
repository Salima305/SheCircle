const loanService = require("./loans.service");

const requestLoan = async (req, res) => {
  try {
    const loan = await loanService.requestLoan({
      communityId: req.body.communityId,
      borrowerId: req.user.userId,
      amount: req.body.amount,
      reason: req.body.reason,
    });
    res.status(201).json({
      success: true,
      message: "Loan request submitted successfully.",
      data: loan,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const getMyLoans = async (req, res) => {
  try {
    const loans = await loanService.getMyLoans(
      req.user.userId,
      req.query.communityId,
    );
    res.status(200).json({
      success: true,
      data: loans,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getPendingLoans = async (req, res) => {
  try {
    const loans = await loanService.getPendingLoans(
      req.user.userId,
      req.query.communityId,
    );
    res.status(200).json({ success: true, data: loans });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const reviewLoan = async (req, res) => {
  try {
    const { status, dueDate } = req.body;

    const loan = await loanService.reviewLoan({
      loanId: req.params.loanId,
      status,
      dueDate,
      adminId: req.user.userId,
    });

    res.status(200).json({
      success: true,
      message: `Loan ${status} successfully.`,
      data: loan,
    });
  } catch (error) {
    console.error(error);
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

module.exports = { requestLoan, getMyLoans, getPendingLoans, reviewLoan };
