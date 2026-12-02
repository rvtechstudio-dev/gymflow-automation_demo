import { MessageCircle, Pencil, RefreshCw, Search, Trash2 } from "lucide-react";
import { formatINR } from "../utils/memberUtils";

// Badge styling by membership status
const BADGE_MAP = {
  Active: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  Expiring: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Overdue: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

// Searchable and filterable member list with WhatsApp demo, edit, renew, and delete actions
export default function MemberTable({
  members,
  search,
  setSearch,
  filter,
  setFilter,
  onRemind,
  onEdit,
  onRenew,
  onDelete,
}) {
  // Filter members by search query and selected status tab
  const filteredMembers = members.filter((m) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q);
    const matchesFilter = filter === "All" || m.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
      {/* Search box and status filter pills */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, or phone..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {["All", "Expiring", "Overdue", "Active"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                filter === tab
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Members data table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs text-slate-400">
            <tr>
              <th className="py-2.5 pr-4">Member</th>
              <th className="py-2.5 pr-4">Plan & Fee</th>
              <th className="py-2.5 pr-4">Expiry</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filteredMembers.map((m) => (
              <tr key={m.id} className="hover:bg-slate-800/30">
                <td className="py-3 pr-4">
                  <div className="font-medium text-white">
                    {m.name} <span className="text-xs text-slate-500">({m.id})</span>
                  </div>
                  <div className="text-xs text-slate-400">{m.phone}</div>
                </td>
                <td className="py-3 pr-4">
                  <div className="text-slate-200">{m.plan}</div>
                  <div className="text-xs text-slate-400">{formatINR(m.amount)}</div>
                </td>
                <td className="py-3 pr-4">
                  <div className="text-slate-200">{m.expiryDate}</div>
                  <div className="text-xs text-slate-400">
                    {m.daysLeft < 0
                      ? `${Math.abs(m.daysLeft)}d overdue`
                      : `${m.daysLeft}d left`}
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs border ${
                      BADGE_MAP[m.status] || "bg-slate-800 text-slate-300 border-slate-700"
                    }`}
                  >
                    {m.status}
                  </span>
                </td>
                <td className="py-3 text-right space-x-2 whitespace-nowrap">
                  <button
                    onClick={() => onRemind(m)}
                    title="WhatsApp Reminder (Demo UI)"
                    className="px-2.5 py-1.5 rounded-lg text-xs bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </button>
                  <button
                    onClick={() => onEdit(m)}
                    title="Edit Member"
                    className="px-2.5 py-1.5 rounded-lg text-xs bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 inline-flex items-center gap-1"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => onRenew(m)}
                    className="px-2.5 py-1.5 rounded-lg text-xs bg-emerald-600 hover:bg-emerald-500 text-white inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Renew
                  </button>
                  <button
                    onClick={() => onDelete(m)}
                    title="Remove Member"
                    className="px-2.5 py-1.5 rounded-lg text-xs bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {filteredMembers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                  No members match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}