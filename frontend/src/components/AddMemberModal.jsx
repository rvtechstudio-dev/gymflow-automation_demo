import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { calculateStatus, isValidEmail } from "../utils/memberUtils";

const PLAN_PRESETS = {
  "Monthly (1M)": { amount: 1500, days: 30 },
  "Quarterly (3M)": { amount: 3600, days: 90 },
  "Half-Yearly (6M)": { amount: 6500, days: 180 },
  "Annual (12M)": { amount: 11000, days: 365 },
};

// Validate strict 10-digit Indian mobile number (digits only, no repeated fake patterns)
function isTenDigitNumber(digits) {
  if (!/^[6-9]\d{9}$/.test(digits)) return false;
  if (/^(\d)\1{9}$/.test(digits)) return false;
  if (/^(\d{2})\1{4}$/.test(digits)) return false;
  return true;
}

// Extract raw 10 digits from stored phone string like "+91 70455 64148"
function extractTenDigits(phoneStr) {
  const digits = String(phoneStr || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  return digits.slice(0, 10);
}

// Modal form supporting both adding a new member and editing an existing member
export default function AddMemberModal({ isOpen, editingMember, onClose, onSave }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState("Monthly (1M)");
  const [amount, setAmount] = useState(1500);
  const [daysLeft, setDaysLeft] = useState(30);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Populate fields when editing an existing member, or reset for a new member
  useEffect(() => {
    if (!isOpen) return;
    if (editingMember) {
      setName(editingMember.name || "");
      setPhone(extractTenDigits(editingMember.phone));
      setEmail(editingMember.email || "");
      setPlan(editingMember.plan || "Monthly (1M)");
      setAmount(editingMember.amount ?? 1500);
      setDaysLeft(editingMember.daysLeft ?? 30);
    } else {
      setName("");
      setPhone("");
      setEmail("");
      setPlan("Monthly (1M)");
      setAmount(1500);
      setDaysLeft(30);
    }
    setErrors({});
  }, [isOpen, editingMember]);

  if (!isOpen) return null;

  // Allow only digits and cap length at 10
  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhone(digitsOnly);
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: "" }));
    }
  };

  // Auto-fill standard fee and duration when membership plan changes
  const handlePlanChange = (nextPlan) => {
    setPlan(nextPlan);
    const preset = PLAN_PRESETS[nextPlan];
    if (preset) {
      setAmount(preset.amount);
      setDaysLeft(preset.days);
    }
  };

  // Validate all required fields plus email format
  const validateForm = () => {
    const nextErrors = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (cleanName.length < 2 || !/^[a-zA-Z\s.'-]+$/.test(cleanName)) {
      nextErrors.name = "Enter a valid full name (min 2 letters).";
    }

    if (phone.length !== 10 || !isTenDigitNumber(phone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number (starts with 6-9).";
    }

    if (!cleanEmail) {
      nextErrors.email = "Email is required.";
    } else if (!isValidEmail(cleanEmail)) {
      nextErrors.email = "Enter a valid email address (e.g., name@example.com).";
    }

    if (Number(amount) < 100 || Number.isNaN(Number(amount))) {
      nextErrors.amount = "Fee must be at least ₹100.";
    }

    if (
      daysLeft === "" ||
      Number.isNaN(Number(daysLeft)) ||
      Number(daysLeft) < -365 ||
      Number(daysLeft) > 730
    ) {
      nextErrors.daysLeft = "Days must be between -365 and 730.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Build and submit validated member payload for create or update
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const parsedDays = Number(daysLeft);
      const expiry = new Date();
      expiry.setDate(expiry.getDate() + parsedDays);

      const payload = {
        id: editingMember?.id || `M-${Math.floor(104 + Math.random() * 890)}`,
        name: name.trim(),
        phone: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`,
        email: email.trim(),
        plan,
        amount: Number(amount),
        expiryDate: expiry.toISOString().slice(0, 10),
        daysLeft: parsedDays,
        status: calculateStatus(parsedDays),
        lastReminder: editingMember?.lastReminder || "—",
      };

      await onSave(payload, Boolean(editingMember));
      onClose();
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        form: err?.message || "Could not save member details.",
      }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-30">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">
            {editingMember ? `Edit Member (${editingMember.id})` : "Add Gym Member"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-sm" autoComplete="off" noValidate>
          <div>
            <label className="text-xs text-slate-400">Full Name *</label>
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
              }}
              className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              placeholder="Soham Patil"
            />
            {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">
                WhatsApp / Contact Number * ({phone.length}/10)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={handlePhoneChange}
                placeholder="9876543210"
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
              {errors.phone && <p className="text-xs text-rose-400 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="text-xs text-slate-400">Days Until Expiry *</label>
              <input
                type="number"
                value={daysLeft}
                onChange={(e) => setDaysLeft(e.target.value)}
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
              {errors.daysLeft && (
                <p className="text-xs text-rose-400 mt-1">{errors.daysLeft}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">Plan *</label>
              <select
                value={plan}
                onChange={(e) => handlePlanChange(e.target.value)}
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              >
                <option>Monthly (1M)</option>
                <option>Quarterly (3M)</option>
                <option>Half-Yearly (6M)</option>
                <option>Annual (12M)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-400">Fee (₹) *</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
              {errors.amount && <p className="text-xs text-rose-400 mt-1">{errors.amount}</p>}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400">Email (for Receipt & Alerts) *</label>
            <input
              type="email"
              name="gym_member_email"
              autoComplete="off"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              placeholder="member@example.com"
            />
            {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
          </div>

          {errors.form && <p className="text-xs text-rose-400">{errors.form}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg bg-slate-800 text-xs text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-xs font-medium text-white"
            >
              {submitting ? "Saving..." : editingMember ? "Update Member" : "Save Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}