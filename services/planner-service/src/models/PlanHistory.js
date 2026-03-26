const mongoose = require("mongoose");

const planHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    username: String,
    plan: {
      breakfast: Object,
      lunch: Object,
      dinner: Object,
    },
    summary: Object,
    filters: Object,
  },
  { timestamps: true }
);

module.exports = mongoose.model("PlanHistory", planHistorySchema);
