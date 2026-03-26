import { useEffect } from "react";

export default function HomePage({
  activePlan = null,
  token = "",
  fetchActivePlan,
  meals = [],
  loadingMeals = false,
}) {
  useEffect(() => {
    console.log("HomePage loaded", { activePlan, meals, loadingMeals });
    if (token) {
      fetchActivePlan(token);
    }
  }, [token, fetchActivePlan]);

  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-wide mb-10">
        🏠 Welcome to Smart Meal Planner
      </h1>

      {/* Active Plan Highlight */}
      {activePlan ? (
        <div className="mb-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-400/50 p-8 rounded-2xl">
          <h3 className="text-2xl font-bold mb-4">🎯 Your Active Plan</h3>
          <p className="text-gray-200 mb-6">{activePlan.name || "Your Current Meal Plan"}</p>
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
        <div className="mb-6 bg-blue-500/20 border border-blue-400/50 p-8 rounded-2xl">
          <h3 className="text-2xl font-bold mb-2">📋 No Active Plan Yet</h3>
          <p className="text-gray-200">
            Browse plans or generate a custom one to get started!
          </p>
        </div>
      )}

      {/* Available Meals */}
      <div className="mt-10">
        <h2 className="text-2xl font-semibold mb-4">🍲 Available Meals ({meals.length})</h2>

        {loadingMeals ? (
          <div className="flex justify-center items-center h-32">
            <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-4 gap-6">
            {meals.length === 0 ? (
              <p className="text-gray-400 col-span-4">No meals available.</p>
            ) : (
              meals.map((meal) => (
                <div
                  key={meal._id ?? meal.id ?? meal.name}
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
    </div>
  );
}
