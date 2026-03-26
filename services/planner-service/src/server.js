const express = require("express");
const cors = require("cors");
const axios = require("axios");
const mongoose = require("mongoose");
const PlanHistory = require("./models/PlanHistory");
const TrainerPlan = require("./models/TrainerPlan");
const PlanAssignment = require("./models/PlanAssignment");
const ActivePlan = require("./models/ActivePlan");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Use env variable for meal service URL (works locally and in Docker)
const MEAL_SERVICE_URL = process.env.MEAL_SERVICE_URL || "http://localhost:3002";
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/smart-meal";

// ✅ Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

function isVegMeal(mealName = "") {
  return !/(chicken|beef|fish|mutton|egg|meat|prawn)/i.test(mealName);
}

function getUserKey(req) {
  return req.headers["x-username"] || req.headers["x-user-id"] || "guest";
}

// ✅ Extract user info from headers (includes role from API Gateway)
function getUserInfo(req) {
  return {
    id: req.headers["x-user-id"],
    username: req.headers["x-username"],
    role: req.headers["x-user-role"],
  };
}

function pickRandomMeals(meals, count) {
  const shuffled = [...meals].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

app.get("/plan", async (req, res) => {
  try {
    const response = await axios.get(`${MEAL_SERVICE_URL}/meals`);
    const meals = response.data || [];

    const calorieTarget = Number(req.query.calorieTarget) || 0;
    const maxCaloriesPerMeal = Number(req.query.maxCaloriesPerMeal) || 0;
    const diet = (req.query.diet || "all").toLowerCase();

    let filteredMeals = [...meals];

    if (diet === "veg") {
      filteredMeals = filteredMeals.filter((meal) => isVegMeal(meal.name));
    }

    if (maxCaloriesPerMeal > 0) {
      filteredMeals = filteredMeals.filter(
        (meal) => Number(meal.calories || 0) <= maxCaloriesPerMeal
      );
    }

    // ✅ Safe check: make sure we have at least 3 meals
    if (!filteredMeals || filteredMeals.length < 3) {
      return res.status(400).json({
        error:
          "Not enough meals after applying filters. Try diet=all or increase max calories.",
      });
    }

    const selectedMeals = pickRandomMeals(filteredMeals, 3);

    const plan = {
      breakfast: selectedMeals[0],
      lunch: selectedMeals[1],
      dinner: selectedMeals[2],
    };

    const totalCalories = Object.values(plan).reduce(
      (sum, meal) => sum + Number(meal?.calories || 0),
      0
    );

    const targetAchievement =
      calorieTarget > 0 ? Math.round((totalCalories / calorieTarget) * 100) : null;

    res.json({
      plan,
      summary: {
        totalCalories,
        calorieTarget,
        targetAchievement,
      },
      filters: {
        diet,
        maxCaloriesPerMeal,
      },
    });
  } catch (err) {
    console.error("Planner error:", err.message);
    res.status(500).json({ error: "Error generating meal plan. Please try again." });
  }
});

app.post("/plan/save", async (req, res) => {
  try {
    const { plan, summary, filters } = req.body || {};

    if (!plan || !plan.breakfast || !plan.lunch || !plan.dinner) {
      return res.status(400).json({ error: "A valid plan is required to save." });
    }

    const userKey = getUserKey(req);
    const userInfo = getUserInfo(req);

    const savedPlan = new PlanHistory({
      userId: userInfo.id || userKey,
      username: userInfo.username || userKey,
      plan,
      summary: summary || null,
      filters: filters || null,
    });

    await savedPlan.save();

    // Remove old plans, keep only 10 latest
    const allPlans = await PlanHistory.find({
      userId: userInfo.id || userKey,
    }).sort({ createdAt: -1 });

    if (allPlans.length > 10) {
      const toDelete = allPlans.slice(10);
      await PlanHistory.deleteMany({
        _id: { $in: toDelete.map((p) => p._id) },
      });
    }

    return res.status(201).json({ message: "Plan saved successfully.", savedPlan });
  } catch (err) {
    console.error("Save plan error:", err);
    res.status(500).json({ error: "Error saving plan" });
  }
});

app.get("/plan/history", async (req, res) => {
  try {
    const userKey = getUserKey(req);
    const userInfo = getUserInfo(req);

    const history = await PlanHistory.find({
      userId: userInfo.id || userKey,
    }).sort({ createdAt: -1 });

    return res.json({ history });
  } catch (err) {
    console.error("History error:", err);
    res.status(500).json({ error: "Error fetching history" });
  }
});

// ========== NEW TRAINER & PLAN MANAGEMENT ENDPOINTS ==========

// ✅ POST /plan/create - Trainer creates a new meal plan
app.post("/plan/create", async (req, res) => {
  try {
    const userInfo = getUserInfo(req);
    const { name, description, isPublic, plan } = req.body;

    // ✅ Validate input
    if (!name || !plan || !plan.breakfast || !plan.lunch || !plan.dinner) {
      return res
        .status(400)
        .json({ error: "Plan requires name and breakfast, lunch, dinner" });
    }

    // ✅ Create plan object
    const newPlan = new TrainerPlan({
      trainerId: userInfo.id,
      trainerName: userInfo.username,
      name,
      description: description || "",
      isPublic: isPublic || false,
      plan,
    });

    await newPlan.save();

    return res.status(201).json({
      message: "Plan created successfully",
      plan: newPlan,
    });
  } catch (err) {
    console.error("Create plan error:", err);
    res.status(500).json({ error: "Error creating plan" });
  }
});

// ✅ GET /trainer/plans - Get all plans created by logged-in trainer
app.get("/trainer/plans", async (req, res) => {
  try {
    const userInfo = getUserInfo(req);
    const plans = await TrainerPlan.find({ trainerId: userInfo.id });
    return res.json({ plans });
  } catch (err) {
    console.error("Fetch trainer plans error:", err);
    res.status(500).json({ error: "Error fetching plans" });
  }
});

// ✅ GET /plans/public - Get all public plans from all trainers
app.get("/plans/public", async (req, res) => {
  try {
    const trainerId = req.query.trainerId;
    let publicPlans = [];

    if (trainerId) {
      // Filter by specific trainer
      publicPlans = await TrainerPlan.find({ trainerId, isPublic: true });
    } else {
      // Get all public plans from all trainers
      publicPlans = await TrainerPlan.find({ isPublic: true });
    }

    return res.json({ plans: publicPlans });
  } catch (err) {
    console.error("Fetch public plans error:", err);
    res.status(500).json({ error: "Error fetching plans" });
  }
});

// ✅ POST /plan/assign - Trainer assigns a plan to a client
app.post("/plan/assign", async (req, res) => {
  try {
    const { planId, clientId } = req.body;

    if (!planId || !clientId) {
      return res.status(400).json({ error: "planId and clientId are required" });
    }

    // ✅ Verify plan exists
    const plan = await TrainerPlan.findById(planId);
    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    // ✅ Add or update assignment
    let assignment = await PlanAssignment.findOne({ clientId });
    if (!assignment) {
      assignment = new PlanAssignment({ clientId, planIds: [] });
    }

    if (!assignment.planIds.includes(planId)) {
      assignment.planIds.push(planId);
      await assignment.save();
    }

    return res.json({ message: "Plan assigned to client successfully" });
  } catch (err) {
    console.error("Assign plan error:", err);
    res.status(500).json({ error: "Error assigning plan" });
  }
});

// ✅ GET /client/plans/assigned - Get plans assigned to a client
app.get("/client/plans/assigned", async (req, res) => {
  try {
    const userInfo = getUserInfo(req);

    const assignment = await PlanAssignment.findOne({ clientId: userInfo.id });
    const planIds = assignment?.planIds || [];

    // ✅ Fetch full plan details
    const assignedPlans = await TrainerPlan.find({
      _id: { $in: planIds },
    });

    return res.json({ plans: assignedPlans });
  } catch (err) {
    console.error("Fetch assigned plans error:", err);
    res.status(500).json({ error: "Error fetching plans" });
  }
});

// ✅ POST /plan/activate - Client sets a plan as active
app.post("/plan/activate", async (req, res) => {
  try {
    const userInfo = getUserInfo(req);
    const { planId } = req.body;

    if (!planId) {
      return res.status(400).json({ error: "planId is required" });
    }

    // ✅ Verify plan exists and is accessible
    const assignment = await PlanAssignment.findOne({ clientId: userInfo.id });
    const assignedPlanIds = assignment?.planIds || [];

    const hasPlan =
      assignedPlanIds.includes(planId) ||
      // Also allow self-generated plans to be activated
      (await PlanHistory.findOne({
        userId: userInfo.id,
        _id: planId,
      }));

    if (!hasPlan) {
      // Check if it's a public plan they can activate
      const publicPlan = await TrainerPlan.findOne({
        _id: planId,
        isPublic: true,
      });

      if (!publicPlan) {
        return res.status(403).json({ error: "Plan not accessible to you" });
      }
    }

    // ✅ Set as active
    let activePlan = await ActivePlan.findOne({ userId: userInfo.id });
    if (!activePlan) {
      activePlan = new ActivePlan({ userId: userInfo.id, planId });
    } else {
      activePlan.planId = planId;
    }
    await activePlan.save();

    return res.json({ message: "Plan activated successfully" });
  } catch (err) {
    console.error("Activate plan error:", err);
    res.status(500).json({ error: "Error activating plan" });
  }
});

// ✅ GET /plan/active - Get the currently active plan for a user
app.get("/plan/active", async (req, res) => {
  try {
    const userInfo = getUserInfo(req);

    const activePlan = await ActivePlan.findOne({ userId: userInfo.id });

    if (!activePlan || !activePlan.planId) {
      return res.json({ activePlan: null });
    }

    // ✅ Find the plan details
    let planDetails = await TrainerPlan.findById(activePlan.planId);

    // ✅ If not found in trainer plans, check user's own generated plans
    if (!planDetails) {
      planDetails = await PlanHistory.findById(activePlan.planId);
    }

    return res.json({ activePlan: planDetails });
  } catch (err) {
    console.error("Fetch active plan error:", err);
    res.status(500).json({ error: "Error fetching active plan" });
  }
});

app.listen(3003, () => console.log("Planner Service running on port 3003"));

//test change