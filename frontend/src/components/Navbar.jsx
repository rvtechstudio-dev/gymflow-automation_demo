import { Dumbbell, Play, Plus, Settings, LogOut } from "lucide-react";

// Top bar for owner navigation between Dashboard and Gym Settings
export default function Navbar({
  gymName,
  activeTab,
  setActiveTab,
  onOpenAdd,
  onRunCron,
  onLogout,
}) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Gym title and owner mode label */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight">{gymName}</h1>
            <p className="text-xs text-slate-400">Owner Automation Panel</p>
          </div>
        </div>

        {/* View tabs, actions, and logout */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-1 flex">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                activeTab === "dashboard"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition ${
                activeTab === "settings"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              Gym Settings
            </button>
          </div>

          <button
            onClick={onOpenAdd}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Member
          </button>

          <button
            onClick={onRunCron}
            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            Simulate Daily Cron
          </button>

          <button
            onClick={onLogout}
            title="Sign out"
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}