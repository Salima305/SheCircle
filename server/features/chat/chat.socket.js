const chatService = require("./chat.service");

function registerChatHandlers(io, socket, onlineUsers) {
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
        const targetSocketId = onlineUsers.get(data.toUserId);
        if (targetSocketId) {
          io.to(targetSocketId).emit("receive_message", savedMessage);
        }
        socket.emit("receive_message", savedMessage);
      } else {
        io.to(data.communityId).emit("receive_message", savedMessage);
      }
    } catch (err) {
      socket.emit("error", { message: "Failed to send message" });
    }
  });

  socket.on("typing", (data) => {
    if (data.isPrivate) {
      const targetSocketId = onlineUsers.get(data.toUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit("typing", { userId: socket.user.userId });
      }
    } else {
      socket
        .to(data.communityId)
        .emit("typing", { userId: socket.user.userId });
    }
  });
}

module.exports = registerChatHandlers;
