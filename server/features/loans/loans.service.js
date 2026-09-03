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
  const loan = await Loan.create({
    communityId,
    borrowerId,
    amount,
    reason,
  });
  return loan;
};

const getMyLoans = async (borrowerId, communityId) => {
  await Loan.updateMany(
    {
      borrowerId,
      communityId,
      status: "approved",
      dueDate: { $lt: new Date() },
    },
    {
      $set: { status: "overdue" },
    },
  );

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

  await Loan.updateMany(
    {
      communityId,
      status: "approved",
      dueDate: { $lt: new Date() },
    },
    {
      $set: { status: "overdue" },
    },
  );

  const loans = await Loan.find({
    communityId,
    status: {
      $in: ["pending", "approved", "overdue", "paid"],
    },
  })
    .populate("borrowerId", "name email")
    .populate("communityId", "name")
    .sort({ createdAt: -1 });

  return loans;
};

const reviewLoan = async ({ loanId, status, dueDate, adminId }) => {
  const allowedStatuses = ["approved", "rejected", "paid", "completed"];

  if (!allowedStatuses.includes(status)) {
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
    throw new Error("You are not authorized to manage this loan.");
  }

  if (status === "approved") {
    if (loan.status !== "pending") {
      throw new Error("Only pending loans can be approved.");
    }

    if (!dueDate) {
      throw new Error("Repayment due date is required.");
    }

    const parsedDueDate = new Date(dueDate);

    if (Number.isNaN(parsedDueDate.getTime())) {
      throw new Error("Invalid repayment due date.");
    }

    if (parsedDueDate <= new Date()) {
      throw new Error("Repayment due date must be in the future.");
    }

    const approvedLoan = await Loan.findOneAndUpdate(
      {
        _id: loanId,
        status: "pending",
      },
      {
        $set: {
          status: "approved",
          dueDate: parsedDueDate,
          reviewedBy: adminId,
        },
      },
      { new: true },
    );

    if (!approvedLoan) {
      throw new Error("Loan has already been reviewed.");
    }

    return approvedLoan;
  }

  if (status === "rejected") {
    if (loan.status !== "pending") {
      throw new Error("Only pending loans can be rejected.");
    }

    const rejectedLoan = await Loan.findOneAndUpdate(
      {
        _id: loanId,
        status: "pending",
      },
      {
        $set: {
          status: "rejected",
          reviewedBy: adminId,
        },
      },
      { new: true },
    );

    if (!rejectedLoan) {
      throw new Error("Loan has already been reviewed.");
    }

    return rejectedLoan;
  }

  if (status === "paid") {
    if (!["approved", "overdue"].includes(loan.status)) {
      throw new Error("Only approved or overdue loans can be marked as paid.");
    }

    const paidLoan = await Loan.findOneAndUpdate(
      {
        _id: loanId,
        status: { $in: ["approved", "overdue"] },
      },
      {
        $set: {
          status: "paid",
        },
      },
      { new: true },
    );

    if (!paidLoan) {
      throw new Error("Loan status has already changed.");
    }

    return paidLoan;
  }

  if (status === "completed") {
    if (loan.status !== "paid") {
      throw new Error("Only paid loans can be completed.");
    }

    const completedLoan = await Loan.findOneAndUpdate(
      {
        _id: loanId,
        status: "paid",
      },
      {
        $set: {
          status: "completed",
        },
      },
      { new: true },
    );

    if (!completedLoan) {
      throw new Error("Loan status has already changed.");
    }

    return completedLoan;
  }
};

module.exports = { requestLoan, getMyLoans, getPendingLoans, reviewLoan };
