// Architecture overview for the MERN frontend + backend automation stack
export default function BlueprintView() {
  const modules = [
    {
      title: "1. React Frontend (gymAutomation/frontend)",
      desc: "Owner dashboard, KPI counters, search/status filters, member onboarding, manual reminder triggers, and renewal actions.",
    },
    {
      title: "2. Node.js + Express + MongoDB Backend (gymAutomation/backend)",
      desc: "REST endpoints (/api/members, /api/reminders/send, /api/cron/run, /api/sheets/sync) with Mongoose Member & AutomationLog schemas.",
    },
    {
      title: "3. Scheduled Cron Jobs (node-cron)",
      desc: "Daily scheduled job (e.g., 09:00 AM IST) scanning expiring (≤5d) and overdue members to dispatch automated follow-ups.",
    },
    {
      title: "4. Google Sheets + WhatsApp / Email APIs",
      desc: "Two-way sheet sync via googleapis service account, WhatsApp Cloud API / Twilio for instant reminders, and Nodemailer/Resend for receipts.",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <h2 className="text-lg font-bold text-white">MERN + Automation Architecture Blueprint</h2>
        <p className="text-xs text-slate-400 mt-1">
          Frontend is ready first; backend services plug into the same API contract without rewriting UI components.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modules.map((mod) => (
          <div
            key={mod.title}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1.5"
          >
            <h3 className="text-sm font-semibold text-indigo-300">{mod.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{mod.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}