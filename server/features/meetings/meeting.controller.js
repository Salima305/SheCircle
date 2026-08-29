const meetingService = require("./meeting.service");

const scheduleMeeting = async (req, res) => {
  try {
    const { title, dateTime } = req.body;
    const { communityId } = req.params;
    const { userId } = req.user;

    const meeting = await meetingService.scheduleMeeting({
      communityId,
      userId,
      title,
      dateTime,
    });

    return res.status(201).json({
      success: true,
      message: "Meeting scheduled successfully",
      data: {
        meetingId: meeting._id,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getMeetings = async (req, res) => {
  try {
    const { userId } = req.user;

    const meetings = await meetingService.getMeetings(userId);

    return res.status(200).json({
      success: true,
      message: "Meetings fetched successfully.",
      data: meetings,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const joinMeeting = async (req, res) => {
  try {
    const { meetingId } = req.params;
    const { userId } = req.user;

    const result = await meetingService.joinMeeting(meetingId, userId);

    return res.status(200).json({
      success: true,
      message: "Joined the meeting successfully",
      data: {
        roomId: result.roomId,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

module.exports = {
  scheduleMeeting,
  getMeetings,
  joinMeeting,
};
