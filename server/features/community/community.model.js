const mongoose = require("mongoose");
const communitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    area: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    availableFunds: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

communitySchema.index({ name: 1, area: 1 }, { unique: true });

module.exports = mongoose.model("Community", communitySchema);
