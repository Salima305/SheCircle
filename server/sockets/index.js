const jwt = require("jsonwebtoken");
const registerChatHandlers = require("../features/chat/chat.socket");
const User = require("../features/auth/user.model");
const ChitFund = require("../features/chitfund/chit.model");
const registerMeetingHandlers = require("../features/meetings/meeting.socket");

const onlineUsers = new Map();

function initSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("No token provided"));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", async (socket) => {
    const user = await User.findById(socket.user.userId);
    const communityIds = user.communityIds;

    socket.join(socket.user.userId);
    communityIds.forEach((communityId) => {
      socket.join(communityId.toString());
    });
    const userFunds = await ChitFund.find({
      $or: [
        { "members.userId": socket.user.userId },
        { adminId: socket.user.userId },
      ],
    });
    userFunds.forEach((fund) => {
      socket.join(`chitfund:${fund._id}`);
    });
    registerChatHandlers(io, socket, onlineUsers);
    registerMeetingHandlers(io, socket);

    onlineUsers.set(socket.user.userId, socket.id);
    socket.emit("online_users_list", Array.from(onlineUsers.keys()));
    user.communityIds.forEach((communityId) => {
      socket
        .to(communityId.toString())
        .emit("user_online", { userId: socket.user.userId });
    });
    socket.on("disconnect", () => {
      onlineUsers.delete(socket.user.userId);
      user.communityIds.forEach((communityId) => {
        socket
          .to(communityId.toString())
          .emit("user_offline", { userId: socket.user.userId });
      });
    });
  });
}

module.exports = initSocket;
