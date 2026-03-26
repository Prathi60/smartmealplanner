import { useState } from "react";

export default function GeneratePlanPage({
  plan,
  preferences,
  setPreferences,
  generatePlan,
  saveCurrentPlan,
  loadingPlan,
  savingPlan,
  meals = [],
  loadingMeals,
  actionMessage = "",
  setActionMessage,
  error = "",
  setError,
}) {
  const planItems = plan?.plan ? Object.entries(plan.plan) : [];
  const totalCalories =
    plan?.summary?.totalCalories ||
    planItems.reduce((sum, [, meal]) => sum + Number(meal?.calories || 0), 0);
  const calorieTarget = Number(plan?.summary?.calorieTarget || preferences.calorieTarget || 0);
  const targetAchievement =
    calorieTarget > 0 ? Math.round((totalCalories / calorieTarget) * 100) : 0;

  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-wide mb-10">
        ⚡ Generate Custom Meal Plan
      </h1>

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

      {/* Available Meals */}
      <div className="mb-10">
        <h2 className="text-2xl font-semibold mb-4">🍲 Available Meals</h2>

        {loadingMeals ? (
          <div className="flex justify-center items-center h-32">
            <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-4 gap-6 mb-10">
            {meals.length === 0 ? (
              <p className="text-gray-400 col-span-4">No meals available.</p>
            ) : (
              meals.map((meal) => (
                <div
                  key={meal._id}
                  className="bg-white/10 backdrop-blur-lg p-5 rounded-2xl shadow-lg hover:scale-105 transition"
                >
                  <h3 className="text-xl font-bold">{meal.name}</h3>
                  <p className="text-sm text-gray-300 mt-2">
                    {meal.calories} calories
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Preferences */}
      <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-lg mb-10">
        <h2 className="text-2xl font-semibold mb-6">Plan Preferences</h2>
        <div className="grid md:grid-cols-3 gap-4">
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

        <div className="flex flex-wrap gap-4 mt-6">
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

      {/* Generated Plan */}
      {plan && (
        <div>
          <h2 className="text-2xl font-semibold mb-4 text-center">
            Your Generated Plan
          </h2>

          <div className="bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-lg mb-6">
            <h3 className="text-xl font-bold mb-4">Nutrition Summary</h3>
            <p className="text-gray-200 mb-2">Total calories: {totalCalories}</p>
            <p className="text-gray-200 mb-4">Target: {calorieTarget || "Not set"}</p>
            {calorieTarget > 0 && (
              <>
                <p className="text-gray-200 mb-2">Target achievement: {targetAchievement}%</p>
                <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-3 bg-gradient-to-r from-pink-500 to-purple-600"
                    style={{ width: `${Math.min(targetAchievement, 100)}%` }}
                  />
                </div>
              </>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {planItems.map(([key, value]) => (
              <div
                key={key}
                className="bg-white/20 backdrop-blur-lg p-6 rounded-2xl text-center shadow-lg"
              >
                <h3 className="text-xl font-bold capitalize mb-2">{key}</h3>
                <p className="text-lg">{value?.name ?? "N/A"}</p>
                <p className="text-sm text-gray-300 mt-1">
                  {value?.calories ?? 0} calories
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
