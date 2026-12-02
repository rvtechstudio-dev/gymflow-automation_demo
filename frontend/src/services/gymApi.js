// Base URL for the Express backend API
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Set to false to use the live Node.js + Express + MongoDB backend
const USE_MOCK = false;

// Fallback sample gym member dataset for mock/demo mode
const INITIAL_MEMBERS = [
  {
    id: "M-101",
    name: "Aarav Deshmukh",
    phone: "+91 98220 11223",
    email: "aarav.d@example.com",
    plan: "Quarterly (3M)",
    amount: 3600,
    expiryDate: "2026-12-03",
    daysLeft: 4,
    status: "Expiring",
    lastReminder: "2026-11-28 09:00 AM",
  },
  {
    id: "M-102",
    name: "Sneha Kulkarni",
    phone: "+91 98901 44556",
    email: "sneha.k@example.com",
    plan: "Monthly (1M)",
    amount: 1500,
    expiryDate: "2026-11-26",
    daysLeft: -3,
    status: "Overdue",
    lastReminder: "2026-11-29 09:00 AM",
  },
  {
    id: "M-103",
    name: "Rohan Jadhav",
    phone: "+91 97654 32109",
    email: "rohan.j@example.com",
    plan: "Annual (12M)",
    amount: 11000,
    expiryDate: "2027-04-15",
    daysLeft: 137,
    status: "Active",
    lastReminder: "—",
  },
];

const DEFAULT_SETTINGS = {
  gymName: "GymFlow Automation",
  ownerEmail: "owner@gymflow.local",
  cronTime: "09:00",
  alertDaysBefore: 5,
  googleSheetId: "",
  whatsappEnabled: true,
  emailEnabled: true,
  sheetsSyncEnabled: true,
};

// API client methods matching backend endpoints
export const gymApi = {
  // Fetch saved gym settings from backend
  async getSettings() {
    if (USE_MOCK) return { ...DEFAULT_SETTINGS };
    const res = await fetch(`${API_BASE_URL}/settings`);
    return res.json();
  },

  // Persist gym settings in backend
  async saveSettings(settingsData) {
    if (USE_MOCK) return settingsData;
    const res = await fetch(`${API_BASE_URL}/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsData),
    });
    return res.json();
  },

  // Fetch all gym members
  async getMembers() {
    if (USE_MOCK) return [...INITIAL_MEMBERS];
    const res = await fetch(`${API_BASE_URL}/members`);
    return res.json();
  },

  // Create a new gym member record
  async createMember(member) {
    if (USE_MOCK) return member;
    const res = await fetch(`${API_BASE_URL}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(member),
    });
    return res.json();
  },

  // Update an existing gym member record by ID
  async updateMember(memberId, updatedData) {
    if (USE_MOCK) return { id: memberId, ...updatedData };
    const res = await fetch(`${API_BASE_URL}/members/${memberId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedData),
    });
    return res.json();
  },

  // Extend member validity by daysToAdd
  async renewMember(memberId, daysToAdd = 30) {
    if (USE_MOCK) return { ok: true, memberId, daysToAdd };
    const res = await fetch(`${API_BASE_URL}/members/${memberId}/renew`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ daysToAdd }),
    });
    return res.json();
  },

  // Delete a member record by ID
  async deleteMember(memberId) {
    if (USE_MOCK) return { ok: true, id: memberId };
    const res = await fetch(`${API_BASE_URL}/members/${memberId}`, {
      method: "DELETE",
    });
    return res.json();
  },

  // Trigger a WhatsApp/Email renewal reminder for a member
  async sendReminder(member, channel = "WhatsApp + Email") {
    if (USE_MOCK) {
      return {
        ok: true,
        log: `[${channel}] Reminder queued for ${member.name} (${member.phone})`,
      };
    }
    const res = await fetch(`${API_BASE_URL}/reminders/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberId: member.id, channel }),
    });
    return res.json();
  },

  // Trigger or simulate the daily cron job
  async runDailyCron() {
    if (USE_MOCK) return { ok: true, time: "09:00 AM" };
    const res = await fetch(`${API_BASE_URL}/cron/run`, { method: "POST" });
    return res.json();
  },
};