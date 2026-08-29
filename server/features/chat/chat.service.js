const Chat = require("./chat.model");

const sendMessage = async ({
  senderId,
  receiverId,
  communityId,
  isPrivate,
  message,
}) => {
  const chat = await Chat.create({
    senderId,
    receiverId: receiverId || null,
    communityId,
    isPrivate,
    message,
  });
  await chat.populate("senderId", "name");
  return chat;
};

const getCommunityChatHistory = async ({ communityId }) => {
  const chats = await Chat.find({ communityId, isPrivate: false })
    .populate("senderId", "name")
    .sort({
      createdAt: 1,
    });
  return chats;
};

const getPrivateChatHistory = async ({ loggedInUserId, otherUserId }) => {
  const chats = await Chat.find({
    isPrivate: true,
    $or: [
      {
        senderId: loggedInUserId,
        receiverId: otherUserId,
      },
      {
        senderId: otherUserId,
        receiverId: loggedInUserId,
      },
    ],
  })
    .populate("senderId", "name")
    .sort({
      createdAt: 1,
    });
  return chats;
};

const postAnnouncement = async ({ senderId, communityId, message }) => {
  const chat = await Chat.create({
    senderId,
    communityId,
    isPrivate: false,
    message,
    isAnnouncement: true,
  });
  await chat.populate("senderId", "name");
  return chat;
};

const getRecentPrivateConversations = async ({ loggedInUserId }) => {
  const chats = await Chat.find({
    isPrivate: true,
    $or: [{ senderId: loggedInUserId }, { receiverId: loggedInUserId }],
  })
    .populate("senderId", "name")
    .populate("receiverId", "name")
    .sort({ createdAt: -1 });
};

module.exports = {
  sendMessage,
  getCommunityChatHistory,
  getPrivateChatHistory,
  postAnnouncement,
};
