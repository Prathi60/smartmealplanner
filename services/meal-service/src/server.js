const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Meal = require("./models/Meal");

const mealData = require("./data/meals.json");

const app = express();
app.use(cors());
app.use(express.json());

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/smart-meal";

// ✅ Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("✅ MongoDB connected");
    // Initialize meals if DB is empty
    await initializeMeals();
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ Initialize meals from JSON
async function initializeMeals() {
  try {
    const count = await Meal.countDocuments();
    if (count === 0) {
      console.log("📝 Adding meals to database...");
      await Meal.insertMany(mealData);
      console.log("✅ Meals initialized");
    }
  } catch (err) {
    console.error("Error initializing meals:", err);
  }
}

app.get("/meals", async (req, res) => {
  try {
    const meals = await Meal.find();
    res.json(meals);
  } catch (err) {
    console.error("Error fetching meals:", err);
    res.status(500).json({ error: "Error fetching meals" });
  }
});

app.post("/meals", async (req, res) => {
  try {
    const { name, calories } = req.body || {};

    if (!name || String(name).trim().length === 0) {
      return res.status(400).json({ error: "Meal name is required" });
    }

    const calorieNumber = Number(calories);
    if (!Number.isFinite(calorieNumber) || calorieNumber <= 0) {
      return res.status(400).json({ error: "Calories must be a positive number" });
    }

    const existingMeal = await Meal.findOne({
      name: { $regex: `^${String(name).trim()}$`, $options: "i" },
    });

    if (existingMeal) {
      return res.status(409).json({ error: "Meal with this name already exists" });
    }

    const createdMeal = await Meal.create({
      name: String(name).trim(),
      calories: calorieNumber,
    });

    return res.status(201).json({ message: "Meal created successfully", meal: createdMeal });
  } catch (err) {
    console.error("Error creating meal:", err);
    res.status(500).json({ error: "Error creating meal" });
  }
});

app.listen(3002, () => console.log("Meal Service running on port 3002"));
