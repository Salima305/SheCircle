const User = require("../auth/user.model");

const registerMeetingSocket = (io, socket) => {
  socket.on("join-room", async (roomId) => {
    const room = io.sockets.adapter.rooms.get(roomId);
    if (room?.has(socket.id)) {
      return;
    }

    const user = await User.findById(socket.user.userId).select("name");

    const existingParticipants = [];

    if (room) {
      for (const socketId of room) {
        if (socketId === socket.id) continue;

        const participantSocket = io.sockets.sockets.get(socketId);

        if (participantSocket) {
          const participant = await User.findById(
            participantSocket.user.userId,
          ).select("name");

          existingParticipants.push({
            userId: participantSocket.user.userId,
            userName: participant?.name || "Participant",
          });
        }
      }
    }

    socket.emit("existing-participants", existingParticipants);

    const existingUsers = [];
    if (room) {
      for (const socketId of room) {
        if (socketId === socket.id) {
          continue;
        }
        const participantSocket = io.sockets.sockets.get(socketId);

        if (participantSocket) {
          existingUsers.push(participantSocket.user.userId);
        }
      }
    }

    socket.join(roomId);

    socket.emit("existing-users", existingUsers);

    socket.to(roomId).emit("user-joined", {
      userId: socket.user.userId,
      userName: user.name,
    });
  });

  socket.on("send-offer", ({ targetUserId, offer }) => {
    socket.to(targetUserId).emit("receive-offer", {
      from: socket.user.userId,
      offer,
    });
  });

  socket.on("send-answer", ({ targetUserId, answer }) => {
    socket.to(targetUserId).emit("receive-answer", {
      from: socket.user.userId,
      answer,
    });
  });

  socket.on("send-ice-candidate", ({ targetUserId, candidate }) => {
    socket.to(targetUserId).emit("receive-ice-candidate", {
      from: socket.user.userId,
      candidate,
    });
  });

  socket.on("leave-room", async (roomId) => {
    const user = await User.findById(socket.user.userId).select("name");

    socket.leave(roomId);

    socket.to(roomId).emit("user-left", {
      userId: socket.user.userId,
      userName: user.name,
    });
  });

  socket.on("media-state", ({ roomId, audio, video }) => {
    socket.to(roomId).emit("media-state", {
      userId: socket.user.userId,
      audio,
      video,
    });
  });
};

module.exports = registerMeetingSocket;
