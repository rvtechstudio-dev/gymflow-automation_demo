import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { isValidEmail } from "../utils/memberUtils";

// Gym profile, daily cron schedule, and integration preferences with validation
export default function GymSettings({ settings, onSave }) {
  const [form, setForm] = useState(settings);
  const [errors, setErrors] = useState({});
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Validate gym settings before saving
  const validateSettings = () => {
    const nextErrors = {};
    if (form.gymName.trim().length < 2) {
      nextErrors.gymName = "Gym name must be at least 2 characters.";
    }
    if (!isValidEmail(form.ownerEmail)) {
      nextErrors.ownerEmail = "Enter a valid owner email address.";
    }
    if (!/^\d{2}:\d{2}$/.test(form.cronTime || "")) {
      nextErrors.cronTime = "Select a valid HH:MM time.";
    }
    if (Number(form.alertDaysBefore) < 1 || Number(form.alertDaysBefore) > 30) {
      nextErrors.alertDaysBefore = "Alert threshold must be between 1 and 30 days.";
    }
    if (form.googleSheetId.trim() && form.googleSheetId.trim().length < 15) {
      nextErrors.googleSheetId = "Google Sheet ID looks too short.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Persist validated gym automation settings
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateSettings()) return;
    await onSave({
      ...form,
      gymName: form.gymName.trim(),
      ownerEmail: form.ownerEmail.trim(),
      googleSheetId: form.googleSheetId.trim(),
    });
    setSavedNotice("Settings saved to database.");
    setTimeout(() => setSavedNotice(""), 2500);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5 text-sm"
      noValidate
    >
      <div>
        <h2 className="text-base font-bold text-white">Gym & Automation Settings</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure gym details, daily cron time, reminder lead days, and integration targets.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-slate-400">Gym Name</label>
          <input
            value={form.gymName}
            onChange={(e) => updateField("gymName", e.target.value)}
            className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
          />
          {errors.gymName && <p className="text-xs text-rose-400 mt-1">{errors.gymName}</p>}
        </div>

        <div>
          <label className="text-xs text-slate-400">Owner Email</label>
          <input
            type="email"
            value={form.ownerEmail}
            onChange={(e) => updateField("ownerEmail", e.target.value)}
            className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
          />
          {errors.ownerEmail && (
            <p className="text-xs text-rose-400 mt-1">{errors.ownerEmail}</p>
          )}
        </div>

        <div>
          <label className="text-xs text-slate-400">Daily Cron Time (IST)</label>
          <input
            type="time"
            value={form.cronTime}
            onChange={(e) => updateField("cronTime", e.target.value)}
            className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
          />
          {errors.cronTime && <p className="text-xs text-rose-400 mt-1">{errors.cronTime}</p>}
        </div>

        <div>
          <label className="text-xs text-slate-400">Expiring Alert Threshold (Days)</label>
          <input
            type="number"
            min="1"
            max="30"
            value={form.alertDaysBefore}
            onChange={(e) => updateField("alertDaysBefore", Number(e.target.value))}
            className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
          />
          {errors.alertDaysBefore && (
            <p className="text-xs text-rose-400 mt-1">{errors.alertDaysBefore}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="text-xs text-slate-400">Google Sheet ID (for Member Sync)</label>
          <input
            value={form.googleSheetId}
            onChange={(e) => updateField("googleSheetId", e.target.value)}
            placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
            className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
          />
          {errors.googleSheetId && (
            <p className="text-xs text-rose-400 mt-1">{errors.googleSheetId}</p>
          )}
        </div>
      </div>

      {/* Notification channels shown in dashboard/demo */}
      <div className="flex flex-wrap gap-5 pt-1 text-xs text-slate-300">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.whatsappEnabled}
            onChange={(e) => updateField("whatsappEnabled", e.target.checked)}
            className="rounded border-slate-700 bg-slate-950"
          />
          WhatsApp Reminders (Demo Display)
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.emailEnabled}
            onChange={(e) => updateField("emailEnabled", e.target.checked)}
            className="rounded border-slate-700 bg-slate-950"
          />
          Email Reminders & Receipts
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.sheetsSyncEnabled}
            onChange={(e) => updateField("sheetsSyncEnabled", e.target.checked)}
            className="rounded border-slate-700 bg-slate-950"
          />
          Google Sheets Auto-Sync
        </label>
      </div>

      <div className="pt-2 flex items-center justify-between">
        <span className="text-xs text-emerald-400">{savedNotice}</span>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white inline-flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          Save Settings
        </button>
      </div>
    </form>
  );
}