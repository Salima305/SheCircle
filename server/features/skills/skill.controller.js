const { request } = require("express");
const skillService = require("../skills/skill.service");

const addSkill = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { skill, description } = req.body;
    const skills = await skillService.addSkill({ userId, skill, description });
    res.status(201).json({
      success: true,
      message: "Skill added successfully",
      data: skills,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getSkill = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { communityId, search } = req.query;
    const skill = await skillService.getSkill({ userId, communityId, search });
    res.status(200).json({
      success: true,
      message: "Skill fetched successfully",
      data: skill,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const requestHelp = async (req, res) => {
  try {
    const io = req.io;
    const requesterId = req.user.userId;
    const receiverId = req.params.memberId;
    const { skill, message, communityId } = req.body;
    const request = await skillService.requestHelp({
      requesterId,
      receiverId,
      communityId,
      skill,
      message,
    });

    io.to(receiverId).emit("skill_request_received", {
      requestId: request._id,
      requesterId,
      skill,
      message,
    });

    res.status(201).json({
      success: true,
      message: "Request sent successfully",
      data: { requestId: request._id },
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const respondToRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status } = req.body;
    const request = await skillService.respondToRequest({
      requestId,
      status,
      receiverId: req.user.userId,
    });
    const io = req.io;
    io.to(request.requesterId.toString()).emit("skill_request_updated", {
      requestId: request._id,
      status: request.status,
    });

    res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: null,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const getRequests = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { type, communityId } = req.query;

    const requests = await skillService.getRequests({
      userId,
      communityId,
      type,
    });

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      data: requests,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

const removeSkill = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { skill } = req.params;
    const updatedUser = await skillService.removeSkill({ userId, skill });
    res.status(200).json({
      success: true,
      message: "Skill removed successfully",
      data: updatedUser,
    });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: error.message, data: null });
  }
};

module.exports = {
  addSkill,
  getSkill,
  requestHelp,
  respondToRequest,
  getRequests,
  removeSkill,
};
