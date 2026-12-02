import { useState } from "react";
import { Dumbbell, Lock, Mail } from "lucide-react";

const OWNER_PASSCODE = import.meta.env.VITE_OWNER_PASSWORD || "rvtech123";

// Dedicated owner login screen so regular gym members cannot access the dashboard
export default function OwnerLogin({ ownerEmail, onLoginSuccess }) {
  const [email, setEmail] = useState(ownerEmail || "owner@gymflow.local");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid owner email.");
      return;
    }
    if (password !== OWNER_PASSCODE) {
      setError("Invalid owner password.");
      return;
    }
    setError("");
    onLoginSuccess(email.trim());
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">GymFlow Owner Login</h1>
            <p className="text-xs text-slate-400">Restricted to gym owner & authorized staff</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="text-xs text-slate-400">Owner Email</label>
            <div className="relative mt-1">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400">Password</label>
            <div className="relative mt-1">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter owner password"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-medium text-white transition"
          >
            Sign In to Owner Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}