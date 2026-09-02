const Vote = require("./vote.model");
const Community = require("../community/community.model");

const createVote = async ({
  question,
  options,
  communityId,
  createdBy,
  adminId,
  expiresAt,
}) => {
  const community = await Community.findById(communityId);

  if (!community) {
    throw new Error("Community not found.");
  }

  if (community.adminId.toString() !== createdBy.toString()) {
    throw new Error("You are not authorized to create a poll.");
  }

  const existingVote = await Vote.findOne({
    communityId,
    question: question.trim(),
  });

  if (existingVote) {
    throw new Error("A poll with this question already exists.");
  }

  const formattedOptions = options.map((option) => ({
    text: option.trim(),
    votes: 0,
  }));

  if (!expiresAt) {
    throw new Error("Poll end date is required.");
  }

  const expiryDate = new Date(`${expiresAt}T23:59:59.999`);

  if (Number.isNaN(expiryDate.getTime())) {
    throw new Error("Invalid poll end date.");
  }

  if (expiryDate <= new Date()) {
    throw new Error("Poll end date must be in the future.");
  }

  const vote = await Vote.create({
    communityId,
    question: question.trim(),
    options: formattedOptions,
    createdBy,
    expiresAt: expiryDate,
  });

  return vote;
};

const getPolls = async ({
  communityId,
  page = 1,
  limit = 10,
  search = "",
  status = "running",
}) => {
  const skip = (page - 1) * limit;

  const query = {
    communityId,
  };

  if (search.trim()) {
    query.question = {
      $regex: search.trim(),
      $options: "i",
    };
  }

  if (status === "running") {
    query.$or = [
      { expiresAt: { $exists: false } },
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } },
    ];
  }

  if (status === "completed") {
    query.expiresAt = {
      $lte: new Date(),
    };
  }

  const [votes, total] = await Promise.all([
    Vote.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),

    Vote.countDocuments(query),
  ]);

  return {
    votes,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const castVote = async ({ pollId, userId, optionIndex }) => {
  const poll = await Vote.findById(pollId);

  if (!poll) {
    throw new Error("Poll not found");
  }

  if (poll.voters.some((voter) => voter.toString() === userId)) {
    throw new Error("You have already voted.");
  }
  if (!poll.expiresAt || new Date() >= poll.expiresAt) {
    throw new Error("Poll has expired");
  }

  const updatedPoll = await Vote.findOneAndUpdate(
    {
      _id: pollId,
      voters: { $ne: userId },
    },
    {
      $inc: { [`options.${optionIndex}.votes`]: 1 },
      $push: { voters: userId },
    },
    { new: true },
  );
  if (!updatedPoll) {
    throw new Error("You have already voted.");
  }

  return updatedPoll;
};

const getPollResults = async (pollId) => {
  const poll = await Vote.findById(pollId);
  if (!poll) {
    throw new Error("No polls found");
  }
  return {
    question: poll.question,
    options: poll.options,
  };
};
module.exports = {
  createVote,
  getPolls,
  castVote,
  getPollResults,
};
