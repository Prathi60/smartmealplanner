export default function HistoryPage({
  planHistory = [],
  loadingHistory = false,
  activePlan = null,
  activatePlan,
}) {
  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-wide mb-10">
        📚 My Plan History
      </h1>

      <p className="text-gray-300 mb-6">
        All meal plans you've generated and saved
      </p>

      {loadingHistory ? (
        <div className="flex justify-center items-center h-32">
          <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
        </div>
      ) : planHistory.length === 0 ? (
        <div className="bg-blue-500/20 border border-blue-400/50 p-8 rounded-2xl">
          <p className="text-gray-200 text-lg">
            No saved plans yet. Generate and save one to see them here! ✨
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {planHistory.map((entry) => (
            <div
              key={entry._id}
              className={`p-6 rounded-2xl shadow-lg transition ${
                activePlan?._id === entry._id
                  ? "bg-gradient-to-br from-blue-500/30 to-cyan-500/30 border-2 border-blue-400"
                  : "bg-white/10 border border-white/20"
              }`}
            >
              <p className="text-xs text-gray-300 mb-4">
                📅 {new Date(entry.createdAt).toLocaleString()}
              </p>

              <div className="space-y-2 text-sm mb-4">
                {Object.entries(entry.plan || {}).map(([mealType, meal]) => (
                  <div key={mealType} className="flex justify-between">
                    <span className="capitalize text-gray-200">{mealType}</span>
                    <span className="font-medium">
                      {meal?.name} ({meal?.calories || 0} cal)
                    </span>
                  </div>
                ))}
              </div>

              {entry.summary?.totalCalories && (
                <p className="text-sm text-purple-200 mb-4 pb-4 border-t border-white/20 pt-4">
                  Total: {entry.summary.totalCalories} calories
                </p>
              )}

              <button
                onClick={() => activatePlan(entry._id)}
                className={`w-full px-4 py-2 rounded-xl font-semibold transition ${
                  activePlan?._id === entry._id
                    ? "bg-blue-500/50 cursor-default"
                    : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:scale-105"
                }`}
              >
                {activePlan?._id === entry._id ? "✅ Active" : "Activate"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
