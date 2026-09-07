const ChitFund = require("./chit.model");
const Community = require("../community/community.model");

const createChitFund = async ({
  communityId,
  adminId,
  monthlyAmount,
  maxMembers,
  name,
}) => {
  const community = await Community.findById(communityId);
  if (community.adminId.toString() !== adminId.toString()) {
    throw new Error("Only the community admin can create a chit fund.");
  }

  const chitFund = await ChitFund.create({
    communityId,
    adminId,
    monthlyAmount,
    members: [],
    name,
    status: "open",
    maxMembers,
  });
  return chitFund;
};

const joinChitFund = async (fundId, userId) => {
  const fund = await ChitFund.findById(fundId);

  if (fund.status !== "open") {
    throw new Error("This fund is not open for joining.");
  }
  const alreadyMember = fund.members.some(
    (m) => m.userId.toString() === userId.toString(),
  );
  if (alreadyMember) {
    throw new Error("You have already joined this fund.");
  }

  if (fund.members.length >= fund.maxMembers) {
    throw new Error("This fund is already full.");
  }

  fund.members.push({ userId, hasWon: false, payments: [] });
  await fund.save();

  if (fund.members.length === fund.maxMembers) {
    return startChitFund(fundId);
  }

  return fund;
};

const startChitFund = async (fundId) => {
  const fund = await ChitFund.findById(fundId);
  if (!fund) {
    throw new Error("Chit fund not found.");
  }
  if (fund.status !== "open") {
    throw new Error("This fund has already started.");
  }
  if (fund.members.length === 0) {
    throw new Error("A chit fund needs members before starting.");
  }

  fund.totalRounds = fund.members.length;

  const rounds = [];
  for (let i = 1; i <= fund.totalRounds; i++) {
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + i);
    rounds.push({ roundNumber: i, endDate, paymentDueDate: endDate });
  }
  fund.rounds = rounds;
  fund.currentRoundIndex = 0;

  fund.status = "active";
  await fund.save();
  return fund;
};

const pickRoundWinner = async (fundId) => {
  const fund = await ChitFund.findById(fundId);
  if (!fund) {
    throw new Error("Chit fund not found");
  }
  if (fund.status === "completed") {
    throw new Error("Chit fund already completed");
  }
  if (fund.members.length === 0) {
    throw new Error("No members joined this fund.");
  }

  const round = fund.rounds[fund.currentRoundIndex];

  if (!round) {
    throw new Error("Current round not found.");
  }

  if (!round.readyToReveal) {
    throw new Error("This round is not ready to reveal yet.");
  }

  const currentRoundNumber = fund.currentRoundIndex + 1;

  const allPaid = fund.members.every((member) =>
    member.payments.some(
      (payment) =>
        payment.roundNumber === currentRoundNumber && payment.status === "paid",
    ),
  );

  if (!allPaid) {
    throw new Error(
      "All members must complete their contribution before revealing winner.",
    );
  }
  const eligible = fund.members.filter((m) => m.hasWon === false);
  if (eligible.length === 0) {
    throw new Error("All members have already won this cycle.");
  }

  const winnerIndex = Math.floor(Math.random() * eligible.length);
  const winnerMember = eligible[winnerIndex];

  round.winner = winnerMember.userId;
  round.revealed = true;
  winnerMember.hasWon = true;

  fund.currentRoundIndex += 1;

  await fund.save();

  return { winnerId: winnerMember.userId, round: round.roundNumber };
};

const createPaymentRequest = async (fundId, memberId, roundNumber) => {
  const fund = await ChitFund.findById(fundId);

  if (!fund) {
    throw new Error("Fund not found");
  }
  const round = fund.rounds.find((r) => r.roundNumber === roundNumber);

  if (!round) {
    throw new Error("Round not found");
  }

  if (new Date() > round.paymentDueDate) {
    throw new Error("Payment due date has passed.");
  }
  const member = fund.members.find(
    (m) => m.userId.toString() === memberId.toString(),
  );

  if (!member) {
    throw new Error("Member not found");
  }

  const existingPayment = member.payments.find(
    (p) => p.roundNumber === roundNumber,
  );

  if (existingPayment) {
    throw new Error("Payment already submitted");
  }

  member.payments.push({
    roundNumber,
    status: "pending",
  });

  await fund.save();
};

const approvePayment = async (fundId, memberId, roundNumber) => {
  const fund = await ChitFund.findById(fundId);

  if (!fund) {
    throw new Error("Fund not found");
  }

  const member = fund.members.find(
    (m) => m.userId.toString() === memberId.toString(),
  );

  if (!member) {
    throw new Error("Member not found");
  }

  const payment = member.payments.find((p) => p.roundNumber === roundNumber);

  if (!payment) {
    throw new Error("Payment request not found");
  }

  payment.status = "paid";
  payment.paidAt = new Date();

  await fund.save();
};

const checkCycleCompletion = async (fundId) => {
  const fund = await ChitFund.findById(fundId);
  const allWon = fund.members.every((m) => m.hasWon);
  if (allWon) {
    fund.status = "completed";
  }
  await fund.save();
};

const getCycleStatus = async (fundId) => {
  const fund = await ChitFund.findById(fundId).populate(
    "members.userId",
    "name",
  );
  if (!fund) {
    throw new Error("Chit fund not found.");
  }
  const currentRoundNumber =
    fund.status === "completed" ? fund.totalRounds : fund.currentRoundIndex + 1;
  const currentRound = fund.rounds.find(
    (round) => round.roundNumber === currentRoundNumber,
  );
  const members = fund.members.map((member) => ({
    userId: member.userId._id,
    name: member.userId.name,
    hasWon: member.hasWon,
    payments: member.payments,
  }));
  const pastWinners = fund.rounds
    .filter((r) => r.revealed)
    .map((r) => r.winner);
  const contributionsThisMonth = fund.members
    .filter((m) =>
      m.payments.some(
        (payment) =>
          payment.roundNumber === currentRoundNumber &&
          payment.status === "paid",
      ),
    )
    .map((m) => m.userId);
  const rounds = fund.rounds.map((round) => ({
    roundNumber: round.roundNumber,
    endDate: round.endDate,
    paymentDueDate: round.paymentDueDate,
    winner: round.winner,
    revealed: round.revealed,
  }));
  return {
    name: fund.name,
    monthlyAmount: fund.monthlyAmount,
    maxMembers: fund.maxMembers,
    currentMonthIndex: fund.currentRoundIndex,
    pastWinners,
    contributionsThisMonth,
    currentRoundNumber,
    members,
    status: fund.status,
    paymentDueDate: currentRound?.paymentDueDate || null,
    rounds,
    readyToReveal: currentRound?.readyToReveal || false,
  };
};

const getAllCycle = async (
  communityId,
  page = 1,
  limit = 20,
  search = "",
  status = "all",
) => {
  const skip = (page - 1) * limit;

  const query = { communityId };

  if (search.trim()) {
    query.name = {
      $regex: search.trim(),
      $options: "i",
    };
  }

  if (status !== "all") {
    query.status = status;
  }

  const funds = await ChitFund.find(query)
    .select(
      "name monthlyAmount status currentRoundIndex totalRounds maxMembers",
    )
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });

  const total = await ChitFund.countDocuments(query);

  const data = funds.map((f) => ({
    cycleId: f._id,
    name: f.name,
    monthlyAmount: f.monthlyAmount,
    maxMembers: f.maxMembers,
    status: f.status,
    currentMonthIndex:
      f.status === "completed" ? f.totalRounds : f.currentRoundIndex + 1,
  }));

  return {
    funds: data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = {
  startChitFund,
  pickRoundWinner,
  createPaymentRequest,
  checkCycleCompletion,
  getCycleStatus,
  createChitFund,
  joinChitFund,
  approvePayment,
  getAllCycle,
};
