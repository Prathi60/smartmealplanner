const mongoose = require("mongoose");

const planAssignmentSchema = new mongoose.Schema(
  {
    clientId: {
      type: String,
      required: true,
    },
    planIds: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("PlanAssignment", planAssignmentSchema);
