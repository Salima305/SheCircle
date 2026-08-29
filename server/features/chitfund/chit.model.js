const mongoose = require("mongoose");

const roundSchema = new mongoose.Schema(
  {
    roundNumber: { type: Number, required: true },
    endDate: { type: Date, required: true },
    paymentDueDate: { type: Date, required: true },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    readyToReveal: { type: Boolean, default: false },
    revealed: { type: Boolean, default: false },
  },
  { _id: false },
);

const memberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    hasWon: { type: Boolean, default: false },
    payments: [
      {
        roundNumber: {
          type: Number,
          required: true,
        },
        status: {
          type: String,
          enum: ["pending", "paid", "rejected"],
          default: "pending",
        },
        paidAt: {
          type: Date,
          default: null,
        },
      },
    ],
  },
  { _id: false },
);

const chitFundSchema = new mongoose.Schema(
  {
    maxMembers: { type: Number, required: true, min: 2 },
    communityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },
    name: { type: String, required: true, trim: true },
    monthlyAmount: { type: Number, required: true, min: 1 },

    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: {
      type: [memberSchema],
      default: [],
    },
    totalRounds: { type: Number, default: 0 },
    currentRoundIndex: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["open", "active", "completed"],
      default: "open",
    },
    rounds: { type: [roundSchema], default: [] },
  },
  { timestamps: true },
);

chitFundSchema.index({ status: 1, "rounds.endDate": 1 });

module.exports = mongoose.model("ChitFund", chitFundSchema);
