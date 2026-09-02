const Meeting = require("./meeting.model");
const Community = require("../community/community.model");
const User = require("../auth/user.model");

const scheduleMeeting = async ({ communityId, userId, title, dateTime }) => {
  if (!title || !dateTime) {
    throw new Error("Title and dateTime are required");
  }
  const meetingDate = new Date(dateTime);

  if (Number.isNaN(meetingDate.getTime())) {
    throw new Error("Invalid dateTime");
  }
  if (meetingDate <= new Date()) {
    throw new Error("Meeting date must be in the future");
  }
  const community = await Community.findById(communityId);

  if (!community) {
    throw new Error("Community not found");
  }

  if (community.adminId.toString() !== userId.toString()) {
    throw new Error("Only the community admin can schedule meetings");
  }

  const user = await User.findOne({
    _id: userId,
    communityIds: communityId,
  });

  if (!user) {
    throw new Error("You are not a member of this community");
  }
  const meeting = await Meeting.create({
    community: communityId,
    title,
    dateTime: meetingDate,
    createdBy: userId,
  });
  return meeting;
};

const getMeetings = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const now = new Date();

  await Meeting.updateMany(
    {
      community: { $in: user.communityIds },
      dateTime: { $lt: now },
      status: { $in: ["scheduled", "live"] },
    },
    {
      $set: { status: "completed" },
    },
  );

  await Meeting.updateMany(
    {
      community: { $in: user.communityIds },
      dateTime: { $gte: now },
      status: "live",
    },
    {
      $set: { status: "scheduled" },
    },
  );

  const meetings = await Meeting.find({
    community: { $in: user.communityIds },
  }).sort({ dateTime: 1 });

  return meetings;
};

const joinMeeting = async (meetingId, userId) => {
  const meeting = await Meeting.findById(meetingId);

  if (!meeting) {
    throw new Error("Meeting not found");
  }

  const user = await User.findOne({
    _id: userId,
    communityIds: meeting.community,
  });

  if (!user) {
    throw new Error("You are not a member of this community");
  }

  if (meeting.status !== "scheduled" && meeting.status !== "live") {
    throw new Error("This meeting cannot be joined");
  }
  if (new Date(meeting.dateTime) <= new Date()) {
    throw new Error("This meeting has already ended.");
  }
  const existingParticipant = meeting.participants.find(
    (participant) => participant.user.toString() === userId.toString(),
  );

  if (!existingParticipant) {
    meeting.participants.push({
      user: userId,
      joinedAt: new Date(),
      leftAt: null,
    });
  }
  if (meeting.status === "scheduled") {
    meeting.status = "live";
  }
  await meeting.save();

  return {
    meeting,
    roomId: `meeting_${meeting._id}`,
  };
};

module.exports = {
  scheduleMeeting,
  getMeetings,
  joinMeeting,
};
