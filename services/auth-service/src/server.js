const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");
const User = require("./models/User");

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/smart-meal";

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// ✅ Use environment variable for secret, fallback for dev only
const SECRET = process.env.JWT_SECRET || "dev_secret_change_in_production";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: "Too many login attempts. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// ✅ Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("✅ Connected to MongoDB");
    // Initialize demo users if DB is empty
    await initializeDemoUsers();
  })
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ Initialize demo users
async function initializeDemoUsers() {
  try {
    const count = await User.countDocuments();
    if (count === 0) {
      console.log("📝 Adding demo users...");
      const demoUsers = [
        { username: "admin", password: "admin123", role: "trainer" },
        { username: "user1", password: "password1", role: "client" },
        { username: "trainer1", password: "trainer123", role: "trainer" },
        { username: "client1", password: "client123", role: "client" },
      ];
      await User.insertMany(demoUsers);
      console.log("✅ Demo users created");
    }
  } catch (err) {
    console.error("Error initializing demo users:", err);
  }
}

app.post("/login", loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;

    // ✅ Validate input
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    // ✅ Check if user exists
    const user = await User.findOne({ username });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // ✅ Sign token with expiry (1 hour)
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      SECRET,
      {
        expiresIn: "1h",
      }
    );

    res.json({ token, username: user.username, role: user.role });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Registration endpoint (public, no auth required)
app.post("/register", async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // ✅ Validate input
    if (!username || !password || !role) {
      return res.status(400).json({ error: "Username, password, and role are required" });
    }

    // ✅ Validate role
    if (!["client", "trainer"].includes(role)) {
      return res.status(400).json({ error: "Role must be 'client' or 'trainer'" });
    }

    // ✅ Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ error: "Username already exists" });
    }

    // ✅ Create new user (password will be hashed in pre-save hook)
    const newUser = new User({
      username,
      password,
      role,
    });

    await newUser.save();

    res.status(201).json({
      message: "User registered successfully",
      userId: newUser._id,
      username: newUser.username,
      role: newUser.role,
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => console.log(`Auth Service running on port ${PORT}`));

