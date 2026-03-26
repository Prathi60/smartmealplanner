const mongoose = require("mongoose");

const trainerPlanSchema = new mongoose.Schema(
  {
    trainerId: {
      type: String,
      required: true,
    },
    trainerName: String,
    name: {
      type: String,
      required: true,
    },
    description: String,
    isPublic: {
      type: Boolean,
      default: false,
    },
    plan: {
      breakfast: Object,
      lunch: Object,
      dinner: Object,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TrainerPlan", trainerPlanSchema);
