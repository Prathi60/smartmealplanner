export default function TrainerLibraryPage({
  publicPlans = [],
  loadingPublicPlans = false,
  activePlan = null,
  activatePlan,
}) {
  return (
    <div>
      <h1 className="text-4xl font-extrabold tracking-wide mb-10">
        🌐 Trainer Plans Library
      </h1>

      <p className="text-gray-300 mb-6">
        Browse public meal plans created by expert trainers
      </p>

      {loadingPublicPlans ? (
        <div className="flex justify-center items-center h-32">
          <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
      ) : publicPlans.length === 0 ? (
        <div className="bg-blue-500/20 border border-blue-400/50 p-8 rounded-2xl">
          <p className="text-gray-200 text-lg">
            No public plans available yet. Be the first trainer to create one! 🚀
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {publicPlans.map((p) => (
            <div
              key={p._id}
              className={`p-6 rounded-2xl shadow-lg hover:shadow-xl transition ${
                activePlan?._id === p._id
                  ? "bg-gradient-to-br from-purple-500/30 to-pink-500/30 border-2 border-purple-400"
                  : "bg-white/10 border border-white/20"
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-bold flex-1">{p.name}</h3>
                <span className="text-xs bg-purple-500/50 px-2 py-1 rounded">
                  {p.trainerName}
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-4">{p.description}</p>
              <div className="bg-white/5 p-4 rounded-lg space-y-2 text-sm mb-4">
                <p>🍳 <span className="font-medium">{p.plan?.breakfast || "N/A"}</span></p>
                <p>🍽️ <span className="font-medium">{p.plan?.lunch || "N/A"}</span></p>
                <p>🍲 <span className="font-medium">{p.plan?.dinner || "N/A"}</span></p>
              </div>
              <button
                onClick={() => activatePlan(p._id)}
                className={`w-full px-4 py-2 rounded-xl font-semibold transition ${
                  activePlan?._id === p._id
                    ? "bg-purple-500/50 cursor-default"
                    : "bg-gradient-to-r from-blue-500 to-cyan-600 hover:scale-105"
                }`}
              >
                {activePlan?._id === p._id ? "✅ Active" : "Activate This Plan"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
