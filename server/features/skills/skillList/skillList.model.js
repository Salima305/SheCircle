const mongoose = require("mongoose");

const skillListSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    category: {
      type: String,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("SkillList", skillListSchema);
