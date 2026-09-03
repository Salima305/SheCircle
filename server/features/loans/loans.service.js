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
  if (!["approved", "rejected"].includes(status)) {
    throw new Error("Invalid status");
  }

  const loan = await Loan.findById(loanId);

  if (!loan) {
    throw new Error("Loan not found.");
  }

  const community = await Community.findById(loan.communityId);

  if (!community) {
    throw new Error("Community not found.");
  }

  if (community.adminId.toString() !== adminId.toString()) {
    throw new Error("You are not authorized to review this loan.");
  }

  const reviewedLoan = await Loan.findOneAndUpdate(
    {
      _id: loanId,
      status: "pending",
    },
    {
      $set: {
        status,
        reviewedBy: adminId,
      },
    },
    {
      new: true,
    },
  );

  if (!reviewedLoan) {
    throw new Error("Loan has already been reviewed.");
  }

  return reviewedLoan;
};

module.exports = { requestLoan, getMyLoans, getPendingLoans, reviewLoan };
