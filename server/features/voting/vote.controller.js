const voteService = require("./vote.service");
const Vote = require("./vote.model");

const createVote = async (req, res) => {
  try {
    const vote = await voteService.createVote({
      question: req.body.question,
      options: req.body.options,
      communityId: req.params.communityId,
      createdBy: req.user.userId,
      adminId: req.user.userId,
      expiresAt: req.body.expiresAt,
    });
    res.status(201).json({
      success: true,
      message: "Poll created successfully",
      data: vote,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getPolls = async (req, res) => {
  try {
    const communityId = req.params.communityId;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";
    const status = req.query.status || "running";

    const result = await voteService.getPolls({
      communityId,
      page,
      limit,
      search,
      status,
    });

    return res.status(200).json({
      success: true,
      data: result.votes,
      pagination: result.pagination,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

const castVote = async (req, res) => {
  try {
    const vote = await voteService.castVote({
      pollId: req.params.pollId,
      optionIndex: req.body.optionIndex,
      userId: req.user.userId,
    });
    res.status(201).json({
      success: true,
      message: "Voting successful",
      data: vote,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const getPollResults = async (req, res) => {
  try {
    const vote = await voteService.getPollResults(req.params.pollId);
    res.status(200).json({ success: true, data: vote });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
module.exports = { createVote, getPolls, castVote, getPollResults };
