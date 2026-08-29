require("dotenv").config();
const express = require("express");

const cors = require("cors");
const connectDB = require("./config/db");
const app = express();
connectDB();
const { Server } = require("socket.io");
const http = require("http");

const initSocket = require("./sockets/index");
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    credentials: true,
  },
});
app.use((req, res, next) => {
  req.io = io;
  next();
});

initSocket(io);

const authRoutes = require("./features/auth/auth.routes");
app.use("/api/v1/auth", authRoutes);

const superadminRoutes = require("./features/superadmin/superadmin.routes");
app.use("/api/v1/superadmin", superadminRoutes);

const communityRoutes = require("./features/community/community.routes");
app.use("/api/v1/community", communityRoutes);

const chatRoutes = require("./features/chat/chat.routes");
app.use("/api/v1/chat", chatRoutes);

const memberRoutes = require("./features/members/member.routes");
app.use("/api/v1/members", memberRoutes);

const voteRoutes = require("./features/voting/vote.routes");
app.use("/api/v1", voteRoutes);

const loanRoutes = require("./features/loans/loans.route");
app.use("/api/v1/loans", loanRoutes);

const SkillRoutes = require("./features/skills/skill.route");
app.use("/api/v1/skills", SkillRoutes);

const skillListRoutes = require("./features/skills/skillList/skillList.routes");
app.use("/api/v1/skills/skillList", skillListRoutes);

const meetingRoutes = require("./features/meetings/meeting.route");
app.use("/api/v1/meetings", meetingRoutes);

const chitFundRoutes = require("./features/chitfund/chit.routes");
app.use("/api/v1/chitfund", chitFundRoutes);

const startChitFundSweep = require("./features/chitfund/chitCycle.cron");
startChitFundSweep();

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
