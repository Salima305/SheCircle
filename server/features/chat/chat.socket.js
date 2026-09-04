const chatService = require("./chat.service");

function registerChatHandlers(io, socket) {
  socket.on("send_message", async (data) => {
    try {
      const messageData = {
        senderId: socket.user.userId,
        communityId: data.communityId,
        message: data.message,
        isPrivate: data.isPrivate,
        receiverId: data.isPrivate ? data.toUserId : null,
      };

      const savedMessage = await chatService.sendMessage(messageData);

      if (data.isPrivate) {
        io.to(data.toUserId).emit("receive_message", savedMessage);
        socket.emit("receive_message", savedMessage);
      } else {
        io.to(data.communityId).emit("receive_message", savedMessage);
      }
    } catch (err) {
      socket.emit("error", { message: "Failed to send message" });
    }
  });

  socket.on("typing", (data) => {
    const typingData = {
      userId: socket.user.userId,
      communityId: data.communityId,
      isPrivate: Boolean(data.isPrivate),
      toUserId: data.toUserId || null,
    };

    if (data.isPrivate) {
      io.to(data.toUserId).emit("typing", typingData);
    } else {
      socket.to(data.communityId).emit("typing", typingData);
    }
  });

  socket.on("stop_typing", (data) => {
    const typingData = {
      userId: socket.user.userId,
      communityId: data.communityId,
      isPrivate: Boolean(data.isPrivate),
      toUserId: data.toUserId || null,
    };

    if (data.isPrivate) {
      io.to(data.toUserId).emit("stop_typing", typingData);
    } else {
      socket.to(data.communityId).emit("stop_typing", typingData);
    }
  });
}

module.exports = registerChatHandlers;
