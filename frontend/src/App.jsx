import React, { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:3000";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white flex items-center justify-center p-6">
          <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-2xl text-center">
            <h1 className="text-4xl font-extrabold mb-4">⚠️ Oops!</h1>
            <p className="text-gray-300 mb-6">Something went wrong. Please refresh the page.</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-pink-500 to-purple-600 px-8 py-3 rounded-xl font-semibold"
            >
              Refresh Page 🔄
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function AppContent() {
  // ✅ Auth state
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [username, setUsername] = useState(localStorage.getItem("username") || "");
  const [role, setRole] = useState(localStorage.getItem("role") || "");
  const [showRegister, setShowRegister] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [registerForm, setRegisterForm] = useState({
    username: "",
    password: "",
    role: "client",
  });

  // ✅ Shared loading & error states
  const [loadingLogin, setLoadingLogin] = useState(false);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  // ✅ CLIENT STATE
  const [meals, setMeals] = useState([]);
  const [plan, setPlan] = useState(null);
  const [planHistory, setPlanHistory] = useState([]);
  const [assignedPlans, setAssignedPlans] = useState([]);
  const [publicPlans, setPublicPlans] = useState([]);
  const [activePlan, setActivePlan] = useState(null);
  const [clientTab, setClientTab] = useState("home");
  const [preferences, setPreferences] = useState({
    diet: "all",
    calorieTarget: "1800",
    maxCaloriesPerMeal: "600",
  });
  const [loadingMeals, setLoadingMeals] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [loadingAssignedPlans, setLoadingAssignedPlans] = useState(false);
  const [loadingPublicPlans, setLoadingPublicPlans] = useState(false);

  // ✅ TRAINER STATE
  const [trainerPlans, setTrainerPlans] = useState([]);
  const [loadingTrainerPlans, setLoadingTrainerPlans] = useState(false);
  const [showCreatePlan, setShowCreatePlan] = useState(false);
  const [createPlanForm, setCreatePlanForm] = useState({
    name: "",
    description: "",
    isPublic: false,
  });
  const [selectedMeals, setSelectedMeals] = useState({
    breakfast: null,
    lunch: null,
    dinner: null,
  });
  const [showAssignPlan, setShowAssignPlan] = useState(false);
  const [assignPlanForm, setAssignPlanForm] = useState({
    planId: "",
    clientId: "",
  });
  const [allUsers, setAllUsers] = useState([]);
  const [customMealForm, setCustomMealForm] = useState({ name: "", calories: "" });
  const [creatingMeal, setCreatingMeal] = useState(false);

  const isAuthError = (err) => {
    const status = err?.response?.status;
    return status === 401 || status === 403;
  };

  const handleSessionExpired = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    setToken("");
    setUsername("");
    setRole("");
    setClientTab("home");
    setError("Session expired or invalid. Please sign in again.");
  };

  // ✅ Login handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoadingLogin(true);

    try {
      const res = await axios.post(`${API}/api/login`, loginForm);
      const { token: newToken, username: loggedInUser, role: userRole } = res.data;

      localStorage.setItem("token", newToken);
      localStorage.setItem("username", loggedInUser);
      localStorage.setItem("role", userRole);
      setToken(newToken);
      setUsername(loggedInUser);
      setRole(userRole);
      setLoginForm({ username: "", password: "" });
      setActionMessage(`Welcome back, ${loggedInUser}!`);
    } catch (err) {
      const msg = err.response?.data?.error || "Login failed. Please try again.";
      setError(msg);
    } finally {
      setLoadingLogin(false);
    }
  };

  // ✅ Register handler
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setLoadingLogin(true);

    try {
      await axios.post(`${API}/api/register`, registerForm);
      setActionMessage(
        `Registration successful! Logging in as ${registerForm.username}...`
      );

      setTimeout(() => {
        setLoginForm({ username: registerForm.username, password: registerForm.password });
        setRegisterForm({ username: "", password: "", role: "client" });
        setShowRegister(false);

        axios
          .post(`${API}/api/login`, {
            username: registerForm.username,
            password: registerForm.password,
          })
          .then((loginRes) => {
            const { token: newToken, username: loggedInUser, role: userRole } = loginRes.data;
            localStorage.setItem("token", newToken);
            localStorage.setItem("username", loggedInUser);
            localStorage.setItem("role", userRole);
            setToken(newToken);
            setUsername(loggedInUser);
            setRole(userRole);
            setLoginForm({ username: "", password: "" });
            setActionMessage(`Welcome, ${loggedInUser}! 🎉`);
          })
          .catch((loginErr) => {
            const msg = loginErr.response?.data?.error || "Auto-login failed. Please sign in manually.";
            setError(msg);
          })
          .finally(() => {
            setLoadingLogin(false);
          });
      }, 500);
    } catch (err) {
      const msg = err.response?.data?.error || "Registration failed. Please try again.";
      setError(msg);
      setLoadingLogin(false);
    }
  };

  // ✅ Logout handler
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    setToken("");
    setUsername("");
    setRole("");
    setClientTab("home");
  };

  // ✅ CLIENT FUNCTIONS
  const fetchMeals = async (activeToken) => {
    setLoadingMeals(true);
    try {
      const res = await axios.get(`${API}/api/meals`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setMeals(res.data || []);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      const msg = err.response?.data?.error || "Failed to load meals.";
      setError(msg);
    } finally {
      setLoadingMeals(false);
    }
  };

  const fetchPlanHistory = async (activeToken) => {
    setLoadingHistory(true);
    try {
      const res = await axios.get(`${API}/api/plan/history`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setPlanHistory(res.data?.history || []);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      console.error("Failed to load history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchAssignedPlans = async (activeToken) => {
    setLoadingAssignedPlans(true);
    try {
      const res = await axios.get(`${API}/api/client/plans/assigned`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setAssignedPlans(res.data?.plans || []);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      console.error("Failed to load assigned plans:", err);
    } finally {
      setLoadingAssignedPlans(false);
    }
  };

  const fetchPublicPlans = async (activeToken) => {
    setLoadingPublicPlans(true);
    try {
      const res = await axios.get(`${API}/api/plans/public`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setPublicPlans(res.data?.plans || []);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      console.error("Failed to load public plans:", err);
    } finally {
      setLoadingPublicPlans(false);
    }
  };

  const fetchActivePlan = async (activeToken) => {
    try {
      const res = await axios.get(`${API}/api/plan/active`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setActivePlan(res.data?.activePlan || null);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      console.error("Error fetching active plan:", err);
    }
  };

  const generatePlan = async () => {
    setLoadingPlan(true);
    setError("");
    setActionMessage("");

    try {
      const res = await axios.get(`${API}/api/plan`, {
        params: {
          diet: preferences.diet,
          calorieTarget: preferences.calorieTarget,
          maxCaloriesPerMeal: preferences.maxCaloriesPerMeal,
        },
        headers: { Authorization: `Bearer ${token}` },
      });
      setPlan(res.data);
      setActionMessage("Smart plan generated successfully ⚡");
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      const msg = err.response?.data?.error || "Failed to generate plan.";
      setError(msg);
    } finally {
      setLoadingPlan(false);
    }
  };

  const saveCurrentPlan = async () => {
    const currentPlan = plan?.plan;
    if (!currentPlan) {
      setError("Generate a plan before saving.");
      return;
    }

    setSavingPlan(true);
    setError("");

    try {
      await axios.post(
        `${API}/api/plan/save`,
        {
          plan: currentPlan,
          summary: plan?.summary,
          filters: plan?.filters,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setActionMessage("Plan saved to history ✅");
      await fetchPlanHistory(token);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      const msg = err.response?.data?.error || "Failed to save plan.";
      setError(msg);
    } finally {
      setSavingPlan(false);
    }
  };

  const activatePlan = async (planId) => {
    setError("");

    try {
      await axios.post(
        `${API}/api/plan/activate`,
        { planId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setActionMessage("Plan activated ✅");
      await fetchActivePlan(token);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      const msg = err.response?.data?.error || "Failed to activate plan.";
      setError(msg);
    }
  };

  // ✅ TRAINER FUNCTIONS
  const fetchTrainerPlans = async (activeToken) => {
    setLoadingTrainerPlans(true);
    try {
      const res = await axios.get(`${API}/api/trainer/plans`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      setTrainerPlans(res.data?.plans || []);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }
      console.error("Failed to load trainer plans:", err);
    } finally {
      setLoadingTrainerPlans(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const defaultUsers = [
        { id: 2, username: "user1" },
        { id: 4, username: "client1" },
      ];
      setAllUsers(defaultUsers);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const createTrainerPlan = async (e) => {
    e.preventDefault();
    setError("");

    if (!createPlanForm.name || !selectedMeals.breakfast || !selectedMeals.lunch || !selectedMeals.dinner) {
      setError("Please enter a plan name and select all meal types.");
      return;
    }

    try {
      await axios.post(
        `${API}/api/plan/create`,
        {
          name: createPlanForm.name,
          description: createPlanForm.description,
          isPublic: createPlanForm.isPublic,
          plan: selectedMeals,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setActionMessage("Plan created successfully ✅");
      setShowCreatePlan(false);
      setCreatePlanForm({ name: "", description: "", isPublic: false });
      setSelectedMeals({ breakfast: null, lunch: null, dinner: null });
      await fetchTrainerPlans(token);
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to create plan.";
      setError(msg);
    }
  };

  const createCustomMeal = async () => {
    const mealName = customMealForm.name.trim();
    const calories = Number(customMealForm.calories);

    if (!mealName) {
      setError("Please enter a meal name.");
      return;
    }

    if (!Number.isFinite(calories) || calories <= 0) {
      setError("Please enter valid calories greater than 0.");
      return;
    }

    setCreatingMeal(true);
    setError("");

    try {
      await axios.post(
        `${API}/api/meals`,
        { name: mealName, calories },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setActionMessage("Custom meal added successfully ✅");
      setCustomMealForm({ name: "", calories: "" });
      await fetchMeals(token);
    } catch (err) {
      if (isAuthError(err)) {
        handleSessionExpired();
        return;
      }

      const msg = err.response?.data?.error || "Failed to add meal.";
      setError(msg);
    } finally {
      setCreatingMeal(false);
    }
  };

  const assignPlanToClient = async (e) => {
    e.preventDefault();
    setError("");

    if (!assignPlanForm.planId || !assignPlanForm.clientId) {
      setError("Please select both a plan and a client.");
      return;
    }

    try {
      await axios.post(
        `${API}/api/plan/assign`,
        {
          planId: assignPlanForm.planId,
          clientId: assignPlanForm.clientId,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setActionMessage("Plan assigned successfully ✅");
      setShowAssignPlan(false);
      setAssignPlanForm({ planId: "", clientId: "" });
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to assign plan.";
      setError(msg);
    }
  };

  // ✅ Load data on token change
  useEffect(() => {
    if (!token) return;

    if (role === "client") {
      fetchMeals(token);
      fetchPlanHistory(token);
      fetchAssignedPlans(token);
      fetchPublicPlans(token);
      fetchActivePlan(token);
    } else if (role === "trainer") {
      fetchMeals(token);
      fetchTrainerPlans(token);
      fetchAllUsers();
    }
  }, [token, role]);

  // ─── LOGIN SCREEN ────────────────────────────────────────────────────────────
  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white flex items-center justify-center p-6">
        <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-2xl w-full max-w-md">
          <h1 className="text-4xl font-extrabold text-center mb-2 tracking-wide">
            🍽 Smart Meal Planner
          </h1>
          <p className="text-center text-gray-300 mb-8 text-sm">
            {showRegister ? "Create your account" : "Sign in to access your meal plans"}
          </p>

          {!showRegister ? (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Username</label>
                <input
                  type="text"
                  placeholder="Enter username"
                  value={loginForm.username}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, username: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  placeholder="Enter password"
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, password: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  required
                />
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-400 text-red-200 px-4 py-2 rounded-xl text-sm">
                  ⚠️ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loadingLogin}
                className="bg-gradient-to-r from-pink-500 to-purple-600 px-8 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingLogin ? "Signing in..." : "Sign In 🔐"}
              </button>

              <button
                type="button"
                onClick={() => setShowRegister(true)}
                className="bg-white/10 border border-white/30 px-8 py-3 rounded-xl font-semibold shadow-lg hover:bg-white/20 transition"
              >
                Create New Account
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Username</label>
                <input
                  type="text"
                  placeholder="Choose username"
                  value={registerForm.username}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, username: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  placeholder="Enter password"
                  value={registerForm.password}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, password: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Account Type</label>
                <select
                  value={registerForm.role}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, role: e.target.value })
                  }
                  className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                >
                  <option value="client" className="text-black">Client</option>
                  <option value="trainer" className="text-black">Gym Trainer</option>
                </select>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-400 text-red-200 px-4 py-2 rounded-xl text-sm">
                  ⚠️ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loadingLogin}
                className="bg-gradient-to-r from-pink-500 to-purple-600 px-8 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loadingLogin ? "Creating account..." : "Register 🎉"}
              </button>

              <button
                type="button"
                onClick={() => setShowRegister(false)}
                className="bg-white/10 border border-white/30 px-8 py-3 rounded-xl font-semibold shadow-lg hover:bg-white/20 transition"
              >
                Back to Login
              </button>
            </form>
          )}

          <p className="text-center text-gray-400 text-xs mt-6">
            Demo Accounts: <br />
            Trainer: <span className="text-white font-medium">admin</span> /{" "}
            <span className="text-white font-medium">admin123</span>
            <br />
            Client: <span className="text-white font-medium">user1</span> /{" "}
            <span className="text-white font-medium">password1</span>
          </p>
        </div>
      </div>
    );
  }

  // ─── TRAINER DASHBOARD ────────────────────────────────────────────────────────
  if (role === "trainer") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white p-6">
        <div className="flex items-center justify-between mb-10">
          <h1 className="text-4xl font-extrabold tracking-wide">💪 Trainer Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-300 text-sm">
              👋 <span className="text-white font-semibold">{username}</span>{" "}
              <span className="bg-green-500/30 px-2 py-1 rounded text-xs font-medium">TRAINER</span>
            </span>
            <button
              onClick={handleLogout}
              className="bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 rounded-xl text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-400 text-red-200 px-4 py-3 rounded-xl text-sm mb-6">
            ⚠️ {error}
          </div>
        )}

        {actionMessage && (
          <div className="bg-green-500/20 border border-green-400 text-green-100 px-4 py-3 rounded-xl text-sm mb-6">
            ✅ {actionMessage}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-4">Create Meal Plan</h2>

            {showCreatePlan ? (
              <form onSubmit={createTrainerPlan} className="flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="Plan name"
                  value={createPlanForm.name}
                  onChange={(e) =>
                    setCreatePlanForm({ ...createPlanForm, name: e.target.value })
                  }
                  className="px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  required
                />

                <textarea
                  placeholder="Description (optional)"
                  value={createPlanForm.description}
                  onChange={(e) =>
                    setCreatePlanForm({
                      ...createPlanForm,
                      description: e.target.value,
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                />

                <div className="flex gap-2">
                  <input type="checkbox" id="isPublic" checked={createPlanForm.isPublic} onChange={(e) =>
                    setCreatePlanForm({
                      ...createPlanForm,
                      isPublic: e.target.checked,
                    })
                  } />
                  <label htmlFor="isPublic" className="text-sm">Make this plan public</label>
                </div>

                <div className="space-y-4">
                  <div className="border border-white/20 rounded-xl p-4 bg-white/5">
                    <p className="text-sm font-medium mb-3">➕ Add Custom Meal</p>
                    <div className="grid md:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Meal name"
                        value={customMealForm.name}
                        onChange={(e) =>
                          setCustomMealForm({ ...customMealForm, name: e.target.value })
                        }
                        className="px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Calories"
                        value={customMealForm.calories}
                        onChange={(e) =>
                          setCustomMealForm({ ...customMealForm, calories: e.target.value })
                        }
                        className="px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={createCustomMeal}
                      disabled={creatingMeal}
                      className="mt-3 bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 rounded-xl font-semibold shadow-lg hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {creatingMeal ? "Adding Meal..." : "Add Meal"}
                    </button>
                  </div>

                  <p className="text-sm font-medium">Select Meals:</p>

                  <div className="border-t border-white/20 pt-2">
                    <p className="text-xs font-medium text-gray-300 mb-2">🍳 Breakfast</p>
                    {meals.map((meal) => (
                      <label key={`breakfast-${meal._id ?? meal.id ?? meal.name}`} className="flex gap-2 text-sm">
                          <input
                            type="radio"
                            name="breakfast"
                            checked={selectedMeals.breakfast === meal.name}
                            onChange={() =>
                              setSelectedMeals({
                                ...selectedMeals,
                                breakfast: meal.name,
                              })
                            }
                          />
                          <span>{meal.name}</span>
                        </label>
                      ))}
                  </div>

                  <div className="border-t border-white/20 pt-2">
                    <p className="text-xs font-medium text-gray-300 mb-2">🍽️ Lunch</p>
                    {meals.map((meal) => (
                      <label key={`lunch-${meal._id ?? meal.id ?? meal.name}`} className="flex gap-2 text-sm">
                          <input
                            type="radio"
                            name="lunch"
                            checked={selectedMeals.lunch === meal.name}
                            onChange={() =>
                              setSelectedMeals({
                                ...selectedMeals,
                                lunch: meal.name,
                              })
                            }
                          />
                          <span>{meal.name}</span>
                        </label>
                      ))}
                  </div>

                  <div className="border-t border-white/20 pt-2">
                    <p className="text-xs font-medium text-gray-300 mb-2">🍲 Dinner</p>
                    {meals.map((meal) => (
                      <label key={`dinner-${meal._id ?? meal.id ?? meal.name}`} className="flex gap-2 text-sm">
                          <input
                            type="radio"
                            name="dinner"
                            checked={selectedMeals.dinner === meal.name}
                            onChange={() =>
                              setSelectedMeals({
                                ...selectedMeals,
                                dinner: meal.name,
                              })
                            }
                          />
                          <span>{meal.name}</span>
                        </label>
                      ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-2 rounded-xl font-semibold shadow-lg hover:scale-105 transition"
                >
                  Create Plan ✅
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowCreatePlan(false);
                    setSelectedMeals({
                      breakfast: null,
                      lunch: null,
                      dinner: null,
                    });
                  }}
                  className="bg-white/10 border border-white/30 px-6 py-2 rounded-xl font-semibold transition"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                onClick={() => setShowCreatePlan(true)}
                className="bg-gradient-to-r from-pink-500 to-purple-600 px-8 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition w-full"
              >
                + Create New Plan
              </button>
            )}
          </div>

          <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-semibold mb-4">Assign Plan to Client</h2>

            {showAssignPlan ? (
              <form onSubmit={assignPlanToClient} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Select Plan</label>
                  <select
                    value={assignPlanForm.planId}
                    onChange={(e) =>
                      setAssignPlanForm({ ...assignPlanForm, planId: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                    required
                  >
                    <option value="">Choose a plan...</option>
                    {trainerPlans.map((p) => (
                      <option key={p._id} value={p._id} className="text-gray-900">
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Select Client</label>
                  <select
                    value={assignPlanForm.clientId}
                    onChange={(e) =>
                      setAssignPlanForm({
                        ...assignPlanForm,
                        clientId: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                    required
                  >
                    <option value="">Choose a client...</option>
                    {allUsers.map((u) => (
                      <option key={u.id} value={u.id} className="text-gray-900">
                        {u.username}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-2 rounded-xl font-semibold shadow-lg hover:scale-105 transition"
                >
                  Assign Plan ✅
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowAssignPlan(false);
                    setAssignPlanForm({ planId: "", clientId: "" });
                  }}
                  className="bg-white/10 border border-white/30 px-6 py-2 rounded-xl font-semibold transition"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                onClick={() => setShowAssignPlan(true)}
                className="bg-gradient-to-r from-blue-500 to-cyan-600 px-8 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition w-full"
              >
                + Assign Plan to Client
              </button>
            )}
          </div>
        </div>

        <div className="mt-10">
          <h2 className="text-2xl font-semibold mb-4">My Meal Plans</h2>

          {loadingTrainerPlans ? (
            <div className="flex justify-center items-center h-32">
              <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
            </div>
          ) : trainerPlans.length === 0 ? (
            <p className="text-gray-300">No plans created yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {trainerPlans.map((p) => (
                <div key={p._id ?? p.id} className="bg-white/10 p-5 rounded-2xl shadow-lg">
                  <h3 className="text-xl font-bold">{p.name}</h3>
                  <p className="text-sm text-gray-300 mt-1">{p.description}</p>
                  <div className="mt-3 space-y-1 text-sm">
                    <p>🍳 {p.plan?.breakfast || "N/A"}</p>
                    <p>🍽️ {p.plan?.lunch || "N/A"}</p>
                    <p>🍲 {p.plan?.dinner || "N/A"}</p>
                  </div>
                  <p className="text-xs text-gray-400 mt-3">
                    {p.isPublic ? "🌐 Public" : "🔒 Private"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── CLIENT DASHBOARD WITH TABS ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900 text-white">
      <header className="bg-black/40 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-3xl font-extrabold">🍽 Smart Meal Planner</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm">
              👋 <span className="font-semibold">{username}</span>{" "}
              <span className="bg-blue-500/30 px-2 py-1 rounded text-xs font-medium">
                CLIENT
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="bg-red-500/20 border border-red-400 text-red-200 px-4 py-3 rounded-xl text-sm mb-6">
            ⚠️ {error}
          </div>
        )}

        {actionMessage && (
          <div className="bg-green-500/20 border border-green-400 text-green-100 px-4 py-3 rounded-xl text-sm mb-6">
            ✅ {actionMessage}
          </div>
        )}

        {/* TAB NAVIGATION */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { id: "home", label: "🏠 Home", icon: "home" },
            { id: "assigned", label: "📋 My Plans", icon: "plans" },
            { id: "library", label: "🌐 Trainer Library", icon: "library" },
            { id: "generate", label: "⚡ Generate Plan", icon: "generate" },
            { id: "history", label: "📚 History", icon: "history" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setClientTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                clientTab === tab.id
                  ? "bg-purple-500 text-white"
                  : "bg-white/10 hover:bg-white/20 text-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* HOME TAB */}
        {clientTab === "home" && (
          <div>
            <h2 className="text-3xl font-bold mb-6">🏠 Welcome Home</h2>

            {activePlan ? (
              <div className="mb-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-400/50 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold mb-4">🎯 Your Active Plan</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-white/10 p-4 rounded-xl">
                    <p className="text-xs text-gray-300 mb-2">🍳 Breakfast</p>
                    <p className="text-lg font-semibold">{activePlan.plan?.breakfast || "N/A"}</p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-xl">
                    <p className="text-xs text-gray-300 mb-2">🍽️ Lunch</p>
                    <p className="text-lg font-semibold">{activePlan.plan?.lunch || "N/A"}</p>
                  </div>
                  <div className="bg-white/10 p-4 rounded-xl">
                    <p className="text-xs text-gray-300 mb-2">🍲 Dinner</p>
                    <p className="text-lg font-semibold">{activePlan.plan?.dinner || "N/A"}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-blue-500/20 border border-blue-400/50 p-8 rounded-2xl mb-6">
                <h3 className="text-2xl font-bold mb-2">📋 No Active Plan Yet</h3>
                <p className="text-gray-200">Browse plans or generate a custom one!</p>
              </div>
            )}

            <h3 className="text-2xl font-bold mb-4">🍲 Available Meals</h3>
            {loadingMeals ? (
              <div className="flex justify-center items-center h-32">
                <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="grid md:grid-cols-4 gap-6">
                {meals.length === 0 ? (
                  <p className="col-span-4 text-gray-400">No meals available.</p>
                ) : (
                  meals.map((meal) => (
                    <div key={meal._id ?? meal.id ?? meal.name} className="bg-white/10 p-5 rounded-2xl shadow-lg hover:scale-105 transition">
                      <h4 className="text-lg font-bold">{meal.name}</h4>
                      <p className="text-sm text-gray-300 mt-2">{meal.calories} cal</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* ASSIGNED PLANS TAB */}
        {clientTab === "assigned" && (
          <div>
            <h2 className="text-3xl font-bold mb-6">📋 Plans Assigned by Trainers</h2>
            {loadingAssignedPlans ? (
              <div className="flex justify-center items-center h-32">
                <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
              </div>
            ) : assignedPlans.length === 0 ? (
              <div className="bg-blue-500/20 border border-blue-400/50 p-8 rounded-2xl">
                <p className="text-gray-200">No plans assigned yet.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {assignedPlans.map((p) => (
                  <div
                    key={p._id ?? p.id}
                    className={`p-5 rounded-2xl shadow-lg ${
                      (activePlan?._id ?? activePlan?.id) === (p._id ?? p.id)
                        ? "bg-gradient-to-br from-green-500/30 to-emerald-500/30 border-2 border-green-400"
                        : "bg-white/10 border border-white/20"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold">{p.name}</h3>
                      <span className="text-xs bg-blue-500/50 px-2 py-1 rounded">{p.trainerName}</span>
                    </div>
                    <p className="text-sm text-gray-300 mb-3">{p.description}</p>
                    <div className="space-y-1 text-sm mb-4">
                      <p>🍳 {p.plan?.breakfast}</p>
                      <p>🍽️ {p.plan?.lunch}</p>
                      <p>🍲 {p.plan?.dinner}</p>
                    </div>
                    <button
                      onClick={() => activatePlan(p._id ?? p.id)}
                      className={`w-full px-4 py-2 rounded-xl font-semibold transition ${
                        (activePlan?._id ?? activePlan?.id) === (p._id ?? p.id)
                          ? "bg-green-500/50 cursor-default"
                          : "bg-gradient-to-r from-pink-500 to-purple-600 hover:scale-105"
                      }`}
                    >
                      {(activePlan?._id ?? activePlan?.id) === (p._id ?? p.id) ? "✅ Active" : "Set as Active"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TRAINER LIBRARY TAB */}
        {clientTab === "library" && (
          <div>
            <h2 className="text-3xl font-bold mb-6">🌐 Trainer Plans Library</h2>
            {loadingPublicPlans ? (
              <div className="flex justify-center items-center h-32">
                <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
              </div>
            ) : publicPlans.length === 0 ? (
              <div className="bg-blue-500/20 border border-blue-400/50 p-8 rounded-2xl">
                <p className="text-gray-200">No public plans available.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publicPlans.map((p) => (
                  <div key={p._id ?? p.id} className="bg-white/10 p-6 rounded-2xl shadow-lg hover:shadow-xl transition">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold">{p.name}</h3>
                      <span className="text-xs bg-purple-500/50 px-2 py-1 rounded">{p.trainerName}</span>
                    </div>
                    <p className="text-sm text-gray-300 mb-3">{p.description}</p>
                    <div className="bg-white/5 p-3 rounded-lg space-y-1 text-sm mb-4">
                      <p>🍳 <span className="font-medium">{p.plan?.breakfast}</span></p>
                      <p>🍽️ <span className="font-medium">{p.plan?.lunch}</span></p>
                      <p>🍲 <span className="font-medium">{p.plan?.dinner}</span></p>
                    </div>
                    <button
                      onClick={() => activatePlan(p._id ?? p.id)}
                      className={`w-full px-4 py-2 rounded-xl font-semibold transition ${
                        (activePlan?._id ?? activePlan?.id) === (p._id ?? p.id)
                          ? "bg-purple-500/50 cursor-default"
                          : "bg-gradient-to-r from-blue-500 to-cyan-600 hover:scale-105"
                      }`}
                    >
                      {(activePlan?._id ?? activePlan?.id) === (p._id ?? p.id) ? "✅ Active" : "Activate This Plan"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* GENERATE PLAN TAB */}
        {clientTab === "generate" && (
          <div>
            <h2 className="text-3xl font-bold mb-6">⚡ Generate Custom Plan</h2>

            <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-lg mb-8">
              <h3 className="text-xl font-semibold mb-6">Plan Preferences</h3>
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1">Diet Type</label>
                  <select
                    value={preferences.diet}
                    onChange={(e) =>
                      setPreferences({ ...preferences, diet: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                  >
                    <option value="all" className="text-black">All</option>
                    <option value="veg" className="text-black">Vegetarian</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Daily Calorie Target</label>
                  <input
                    type="number"
                    min="0"
                    value={preferences.calorieTarget}
                    onChange={(e) =>
                      setPreferences({ ...preferences, calorieTarget: e.target.value })
                    }
                    className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    placeholder="e.g. 1800"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Max Calories Per Meal</label>
                  <input
                    type="number"
                    min="0"
                    value={preferences.maxCaloriesPerMeal}
                    onChange={(e) =>
                      setPreferences({
                        ...preferences,
                        maxCaloriesPerMeal: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-xl bg-white/20 border border-white/30 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400"
                    placeholder="e.g. 600"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <button
                  onClick={generatePlan}
                  disabled={loadingPlan}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 px-8 py-3 rounded-xl font-semibold shadow-lg hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loadingPlan ? "Generating..." : "Generate Smart Plan ⚡"}
                </button>

                <button
                  onClick={saveCurrentPlan}
                  disabled={savingPlan || !plan?.plan}
                  className="bg-white/10 border border-white/30 px-8 py-3 rounded-xl font-semibold shadow-lg hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {savingPlan ? "Saving..." : "Save This Plan 💾"}
                </button>
              </div>
            </div>

            {plan && (
              <div>
                <h3 className="text-xl font-bold mb-4">Your Generated Plan</h3>
                <div className="bg-white/10 p-6 rounded-2xl shadow-lg mb-6">
                  <h4 className="font-semibold mb-3">Nutrition Summary</h4>
                  <p className="text-gray-200 mb-2">Total calories: {plan.summary?.totalCalories || 0}</p>
                  <p className="text-gray-200">Target: {plan.summary?.calorieTarget || "Not set"}</p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {Object.entries(plan.plan || {}).map(([key, value]) => (
                    <div key={key} className="bg-white/20 p-6 rounded-2xl text-center shadow-lg">
                      <h5 className="text-lg font-bold capitalize mb-2">{key}</h5>
                      <p>{value?.name ?? "N/A"}</p>
                      <p className="text-sm text-gray-300 mt-1">{value?.calories ?? 0} cal</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* HISTORY TAB */}
        {clientTab === "history" && (
          <div>
            <h2 className="text-3xl font-bold mb-6">📚 My Plan History</h2>
            {loadingHistory ? (
              <div className="flex justify-center items-center h-32">
                <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
              </div>
            ) : planHistory.length === 0 ? (
              <div className="bg-blue-500/20 border border-blue-400/50 p-8 rounded-2xl">
                <p className="text-gray-200">No saved plans yet.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {planHistory.map((entry) => (
                  <div key={entry._id ?? entry.id} className="bg-white/10 p-6 rounded-2xl shadow-lg">
                    <p className="text-xs text-gray-300 mb-4">
                      📅 {new Date(entry.createdAt).toLocaleString()}
                    </p>

                    <div className="space-y-2 text-sm mb-4">
                      {Object.entries(entry.plan || {}).map(([mealType, meal]) => (
                        <div key={mealType} className="flex justify-between">
                          <span className="capitalize text-gray-200">{mealType}</span>
                          <span className="font-medium">{meal?.name} ({meal?.calories || 0} cal)</span>
                        </div>
                      ))}
                    </div>

                    {entry.summary?.totalCalories && (
                      <p className="text-sm text-purple-200 mb-4 pb-4 border-t border-white/20 pt-4">
                        Total: {entry.summary.totalCalories} calories
                      </p>
                    )}

                    <button
                      onClick={() => activatePlan(entry._id ?? entry.id)}
                      className={`w-full px-4 py-2 rounded-xl font-semibold transition ${
                        (activePlan?._id ?? activePlan?.id) === (entry._id ?? entry.id)
                          ? "bg-blue-500/50 cursor-default"
                          : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:scale-105"
                      }`}
                    >
                      {(activePlan?._id ?? activePlan?.id) === (entry._id ?? entry.id) ? "✅ Active" : "Activate"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
