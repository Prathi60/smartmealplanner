const express = require("express");
const cors = require("cors");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// ✅ Use environment variables for service URLs
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || "http://localhost:3001";
const MEAL_SERVICE_URL = process.env.MEAL_SERVICE_URL || "http://localhost:3002";
const PLANNER_SERVICE_URL = process.env.PLANNER_SERVICE_URL || "http://localhost:3003";

const SECRET = process.env.JWT_SECRET || "dev_secret_change_in_production";

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: "Too many login attempts. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// ✅ JWT verification middleware
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: "Invalid or expired token." });
  }
}

// ✅ Role verification middleware
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res
        .status(403)
        .json({
          error: `Access denied. Required role: ${allowedRoles.join(" or ")}`,
        });
    }
    next();
  };
}

// ✅ Public route — no auth needed
app.post("/api/login", loginLimiter, async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/login`, req.body);
    res.json(response.data);
  } catch (err) {
    console.error("Login error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Login failed. Please try again.";
    res.status(status).json({ error: message });
  }
});

// ✅ Public route — registration (no auth needed)
app.post("/api/register", async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/register`, req.body);
    res.status(201).json(response.data);
  } catch (err) {
    console.error("Registration error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Registration failed. Please try again.";
    res.status(status).json({ error: message });
  }
});

// ✅ Protected routes — require valid JWT
app.get("/api/meals", verifyToken, async (req, res) => {
  try {
    const response = await axios.get(`${MEAL_SERVICE_URL}/meals`);
    res.json(response.data);
  } catch (err) {
    console.error("Meals error:", err.message);
    res.status(500).json({ error: "Failed to fetch meals. Please try again." });
  }
});

app.post("/api/meals", verifyToken, requireRole(["trainer"]), async (req, res) => {
  try {
    const response = await axios.post(`${MEAL_SERVICE_URL}/meals`, req.body);
    res.status(201).json(response.data);
  } catch (err) {
    console.error("Create meal error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to create meal.";
    res.status(status).json({ error: message });
  }
});

app.get("/api/plan", verifyToken, async (req, res) => {
  try {
    const response = await axios.get(`${PLANNER_SERVICE_URL}/plan`, {
      params: req.query,
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Plan error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to generate plan. Please try again.";
    res.status(status).json({ error: message });
  }
});

app.get("/api/plan/history", verifyToken, async (req, res) => {
  try {
    const response = await axios.get(`${PLANNER_SERVICE_URL}/plan/history`, {
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Plan history error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to fetch plan history.";
    res.status(status).json({ error: message });
  }
});

app.post("/api/plan/save", verifyToken, async (req, res) => {
  try {
    const response = await axios.post(`${PLANNER_SERVICE_URL}/plan/save`, req.body, {
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
        "x-user-role": req.user.role,
      },
    });
    res.status(201).json(response.data);
  } catch (err) {
    console.error("Plan save error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to save plan.";
    res.status(status).json({ error: message });
  }
});

// ========== NEW TRAINER & PLAN MANAGEMENT ROUTES ==========

// ✅ POST /api/plan/create - Create a trainer plan
app.post("/api/plan/create", verifyToken, requireRole(["trainer"]), async (req, res) => {
  try {
    const response = await axios.post(`${PLANNER_SERVICE_URL}/plan/create`, req.body, {
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
        "x-user-role": req.user.role,
      },
    });
    res.status(201).json(response.data);
  } catch (err) {
    console.error("Plan create error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to create plan.";
    res.status(status).json({ error: message });
  }
});

// ✅ GET /api/trainer/plans - Get trainer's plans
app.get("/api/trainer/plans", verifyToken, requireRole(["trainer"]), async (req, res) => {
  try {
    const response = await axios.get(`${PLANNER_SERVICE_URL}/trainer/plans`, {
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
        "x-user-role": req.user.role,
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Trainer plans error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to fetch trainer plans.";
    res.status(status).json({ error: message });
  }
});

// ✅ GET /api/plans/public - Get all public plans
app.get("/api/plans/public", verifyToken, async (req, res) => {
  try {
    const response = await axios.get(`${PLANNER_SERVICE_URL}/plans/public`, {
      params: req.query,
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
        "x-user-role": req.user.role,
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Public plans error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to fetch public plans.";
    res.status(status).json({ error: message });
  }
});

// ✅ POST /api/plan/assign - Trainer assigns plan to client
app.post("/api/plan/assign", verifyToken, requireRole(["trainer"]), async (req, res) => {
  try {
    const response = await axios.post(`${PLANNER_SERVICE_URL}/plan/assign`, req.body, {
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
        "x-user-role": req.user.role,
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Plan assign error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to assign plan.";
    res.status(status).json({ error: message });
  }
});

// ✅ GET /api/client/plans/assigned - Get plans assigned to client
app.get("/api/client/plans/assigned", verifyToken, async (req, res) => {
  try {
    const response = await axios.get(`${PLANNER_SERVICE_URL}/client/plans/assigned`, {
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
        "x-user-role": req.user.role,
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Assigned plans error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to fetch assigned plans.";
    res.status(status).json({ error: message });
  }
});

// ✅ POST /api/plan/activate - Set a plan as active
app.post("/api/plan/activate", verifyToken, async (req, res) => {
  try {
    const response = await axios.post(`${PLANNER_SERVICE_URL}/plan/activate`, req.body, {
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
        "x-user-role": req.user.role,
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Plan activate error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to activate plan.";
    res.status(status).json({ error: message });
  }
});

// ✅ GET /api/plan/active - Get user's active plan
app.get("/api/plan/active", verifyToken, async (req, res) => {
  try {
    const response = await axios.get(`${PLANNER_SERVICE_URL}/plan/active`, {
      headers: {
        "x-user-id": req.user.id,
        "x-username": req.user.username,
        "x-user-role": req.user.role,
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Active plan error:", err.message);
    const status = err.response?.status || 500;
    const message = err.response?.data?.error || "Failed to fetch active plan.";
    res.status(status).json({ error: message });
  }
});

app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));
