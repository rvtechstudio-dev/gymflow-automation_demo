import { formatINR } from "../utils/memberUtils";

// Display summary KPIs for active, expiring, overdue members, and revenue
export default function KpiCards({ members }) {
  const active = members.filter((m) => m.status === "Active").length;
  const expiring = members.filter((m) => m.status === "Expiring").length;
  const overdue = members.filter((m) => m.status === "Overdue").length;
  const revenue = members.reduce((sum, m) => sum + Number(m.amount || 0), 0);

  const items = [
    { label: "Active Members", value: active, style: "text-emerald-400" },
    { label: "Expiring Soon (≤5d)", value: expiring, style: "text-amber-400" },
    { label: "Overdue Renewals", value: overdue, style: "text-rose-400" },
    { label: "Tracked Revenue", value: formatINR(revenue), style: "text-indigo-400" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="bg-slate-900 border border-slate-800 rounded-xl p-4"
        >
          <p className="text-xs text-slate-400 uppercase tracking-wider">{item.label}</p>
          <p className={`text-2xl font-bold mt-1 ${item.style}`}>{item.value}</p>
        </div>
      ))}
    </div>
  );
}