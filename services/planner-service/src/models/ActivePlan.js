const mongoose = require("mongoose");

const activePlanSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
    },
    planId: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("ActivePlan", activePlanSchema);
