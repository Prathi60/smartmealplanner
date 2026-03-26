export default function AssignedPlansPage({
  assignedPlans = [],
  loadingAssignedPlans = false,
  activePlan = null,
  activatePlan,
}) {
  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-wide mb-10">
        📋 Plans Assigned by Trainers
      </h1>

      {loadingAssignedPlans ? (
        <div className="flex justify-center items-center h-32">
          <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
      ) : assignedPlans.length === 0 ? (
        <div className="bg-blue-500/20 border border-blue-400/50 p-8 rounded-2xl">
          <p className="text-gray-200 text-lg">
            No plans assigned yet. Browse trainer plans or generate your own! 💪
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignedPlans.map((p) => (
            <div
              key={p._id}
              className={`p-5 rounded-2xl shadow-lg hover:shadow-xl transition ${
                activePlan?._id === p._id
                  ? "bg-gradient-to-br from-green-500/30 to-emerald-500/30 border-2 border-green-400"
                  : "bg-white/10 border border-white/20"
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-bold flex-1">{p.name}</h3>
                <span className="text-xs bg-blue-500/50 px-2 py-1 rounded">
                  {p.trainerName}
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-4">{p.description}</p>
              <div className="space-y-2 text-sm mb-4">
                <p>🍳 {p.plan?.breakfast || "N/A"}</p>
                <p>🍽️ {p.plan?.lunch || "N/A"}</p>
                <p>🍲 {p.plan?.dinner || "N/A"}</p>
              </div>
              <button
                onClick={() => activatePlan(p._id)}
                className={`w-full px-4 py-2 rounded-xl font-semibold transition ${
                  activePlan?._id === p._id
                    ? "bg-green-500/50 cursor-default"
                    : "bg-gradient-to-r from-pink-500 to-purple-600 hover:scale-105"
                }`}
              >
                {activePlan?._id === p._id ? "✅ Active" : "Set as Active"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
