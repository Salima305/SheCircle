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

    if (!user) {
      socket.disconnect();
      return;
    }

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

    registerChatHandlers(io, socket);

    registerMeetingHandlers(io, socket);

    const userId = socket.user.userId;

    if (!onlineUsers.has(userId)) {
      onlineUsers.set(userId, new Set());
    }

    const userSockets = onlineUsers.get(userId);
    const wasOffline = userSockets.size === 0;

    userSockets.add(socket.id);

    socket.emit("online_users_list", Array.from(onlineUsers.keys()));

    if (wasOffline) {
      user.communityIds.forEach((communityId) => {
        socket.to(communityId.toString()).emit("user_online", { userId });
      });
    }

    socket.on("disconnect", () => {
      const sockets = onlineUsers.get(userId);

      if (!sockets) return;

      sockets.delete(socket.id);

      if (sockets.size === 0) {
        onlineUsers.delete(userId);

        user.communityIds.forEach((communityId) => {
          socket.to(communityId.toString()).emit("user_offline", { userId });
        });
      }
    });
  });
}
module.exports = initSocket;
