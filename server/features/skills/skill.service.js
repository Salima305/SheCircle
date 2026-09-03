const SkillExchange = require("../skills/skill.model");
const User = require("../auth/user.model");
const mongoose = require("mongoose");

const addSkill = async ({ userId, description, skill }) => {
  const user = await User.findById(userId);
  const alreadyHasSkill = user.skills.some(
    (s) => s.skill.toLowerCase() === skill.toLowerCase(),
  );
  if (alreadyHasSkill) {
    throw new Error("You already have this skill added.");
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $push: { skills: { skill, description } } },
    { new: true },
  );

  return updatedUser;
};

const getSkill = async ({ userId, communityId, search }) => {
  const skills = await User.aggregate([
    {
      $match: {
        communityIds: new mongoose.Types.ObjectId(communityId),
        _id: { $ne: new mongoose.Types.ObjectId(userId) },
      },
    },
    { $unwind: "$skills" },
    { $match: { "skills.skill": { $regex: search, $options: "i" } } },
    {
      $project: {
        memberId: "$_id",
        memberName: "$name",
        skill: "$skills.skill",
        description: "$skills.description",
        _id: 0,
      },
    },
  ]);
  return skills;
};

const requestHelp = async ({
  requesterId,
  receiverId,
  communityId,
  skill,
  message,
}) => {
  const existingRequest = await SkillExchange.findOne({
    requesterId,
    receiverId,
    communityId,
    status: "pending",
    skill: {
      $regex: `^${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      $options: "i",
    },
  });

  if (existingRequest) {
    throw new Error(
      "You have already requested help for this skill in this community.",
    );
  }

  const request = await SkillExchange.create({
    requesterId,
    receiverId,
    communityId,
    skill,
    message,
  });

  return request;
};

const respondToRequest = async ({ requestId, status, receiverId }) => {
  if (!["accepted", "declined"].includes(status)) {
    throw new Error("Invalid request status.");
  }

  const request = await SkillExchange.findOneAndUpdate(
    {
      _id: requestId,
      receiverId,
      status: "pending",
    },
    { $set: { status } },
    { new: true },
  );

  if (!request) {
    throw new Error("Request has already been responded to or was not found.");
  }

  return request;
};

const getRequests = async ({ userId, communityId, type }) => {
  const filter =
    type === "sent"
      ? { requesterId: userId, communityId }
      : { receiverId: userId, communityId };

  const requests = await SkillExchange.find(filter)
    .populate("requesterId", "name")
    .populate("receiverId", "name")
    .sort({ createdAt: -1 });

  return requests;
};

const removeSkill = async ({ userId, skill }) => {
  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $pull: { skills: { skill } } },
    { new: true },
  );
  return updatedUser;
};

module.exports = {
  addSkill,
  getSkill,
  requestHelp,
  respondToRequest,
  getRequests,
  removeSkill,
};
