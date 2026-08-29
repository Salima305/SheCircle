const Loan = require("./loans.model");
const Community = require("../community/community.model");
const User = require("../auth/user.model");

const requestLoan = async ({ communityId, borrowerId, amount, reason }) => {
  if (amount <= 0) {
    throw new Error("Amount must be greater than zero.");
  }
  const community = await Community.findById(communityId);
  if (!community) {
    throw new Error("Community not found.");
  }
  const user = await User.findById(borrowerId);
  if (!user) {
    throw new Error("User not found");
  }
  const joined = user.communityIds.some((id) => id.toString() === communityId);
  if (!joined) {
    throw new Error("You are not a member of this community.");
  }
  const pendingLoan = await Loan.findOne({
    borrowerId,
    communityId,
    status: "pending",
  });
  if (pendingLoan) {
    throw new Error("You already have a pending loan request.");
  }
  if (amount > 50000) {
    throw new Error("Maximum loan amount is ₹50,000.");
  }
  const loan = await Loan.create({ communityId, borrowerId, amount, reason });
  return loan;
};

const getMyLoans = async (borrowerId, communityId) => {
  const loans = await Loan.find({ borrowerId, communityId })
    .populate("communityId", "name")
    .sort({ createdAt: -1 });
  return loans;
};

const getPendingLoans = async (adminId, communityId) => {
  const community = await Community.findById(communityId);
  if (!community) {
    throw new Error("Community not found.");
  }
  if (community.adminId.toString() !== adminId.toString()) {
    throw new Error("You are not authorized to view loans for this community.");
  }
  const loans = await Loan.find({
    communityId,
    status: "pending",
  })
    .populate("borrowerId", "name email")
    .populate("communityId", "name");
  return loans;
};

const reviewLoan = async ({ loanId, status, adminId }) => {
  const loan = await Loan.findById(loanId);
  if (!loan) {
    throw new Error("Loan not found.");
  }

  if (loan.status !== "pending") {
    throw new Error("Loan has already been reviewed.");
  }

  if (!["approved", "rejected"].includes(status)) {
    throw new Error("Invalid status");
  }

  const community = await Community.findById(loan.communityId);
  if (community.adminId.toString() !== adminId.toString()) {
    throw new Error("You are not authorized to review this loan.");
  }
  loan.status = status;
  loan.reviewedBy = adminId;
  await loan.save();
  return loan;
};

module.exports = { requestLoan, getMyLoans, getPendingLoans, reviewLoan };
