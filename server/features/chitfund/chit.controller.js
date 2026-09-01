const ChitFund = require("./chit.model");
const ChitFundService = require("./chit.service");

const createChitFund = async (req, res) => {
  try {
    const { monthlyAmount, maxMembers, name } = req.body;
    const adminId = req.user.userId;
    const communityId = req.params.communityId;
    const fund = await ChitFundService.createChitFund({
      communityId,
      adminId,
      monthlyAmount,
      maxMembers,
      name,
    });
    return res.status(201).json({
      success: true,
      message: "Fund created successfully",
      data: { cycleId: fund._id },
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const joinChitFund = async (req, res) => {
  try {
    const { cycleId } = req.params;
    const { userId } = req.user;

    const join = await ChitFundService.joinChitFund(cycleId, userId);

    return res.status(200).json({
      success: true,
      message: "Joined the fund successfully",
      data: { cycleId: join._id },
    });
  } catch (error) {
    return res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const revealWinner = async (req, res) => {
  try {
    const { cycleId } = req.params;
    const result = await ChitFundService.pickRoundWinner(cycleId);
    await ChitFundService.checkCycleCompletion(cycleId);

    req.io.to(`chitfund:${cycleId}`).emit("chit_winner_revealed", result);
    return res.status(200).json({
      success: true,
      message: "Winner revealed successfully.",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const createPaymentRequest = async (req, res) => {
  try {
    const { cycleId } = req.params;
    const { memberId, roundNumber } = req.body;

    await ChitFundService.createPaymentRequest(cycleId, memberId, roundNumber);
    return res.status(200).json({
      success: true,
      message: "Contribution recorded successfully.",
      data: null,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getStatus = async (req, res) => {
  try {
    const { cycleId } = req.params;
    const status = await ChitFundService.getCycleStatus(cycleId);
    return res.status(200).json({
      success: true,
      message: "Status fetched successfully.",
      data: status,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getAllCycle = async (req, res) => {
  try {
    const communityId = req.params.communityId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || "";
    const status = req.query.status || "all";

    const result = await ChitFundService.getAllCycle(
      communityId,
      page,
      limit,
      search,
      status,
    );

    return res.status(200).json({
      success: true,
      message: "Chit cycles fetched successfully.",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const approvePayment = async (req, res) => {
  try {
    const { cycleId } = req.params;
    const { memberId, roundNumber } = req.body;

    await ChitFundService.approvePayment(cycleId, memberId, roundNumber);

    return res.status(200).json({
      success: true,
      message: "Payment approved successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createChitFund,
  revealWinner,
  createPaymentRequest,
  getStatus,
  getAllCycle,
  joinChitFund,
  approvePayment,
};
