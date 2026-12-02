import mongoose from "mongoose";

// Schema representing a gym member tracked by the owner dashboard and cron jobs
const memberSchema = new mongoose.Schema(
  {
    memberId: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "" },
    plan: { type: String, default: "Monthly (1M)" },
    amount: { type: Number, default: 1500 },
    expiryDate: { type: String, required: true }, // YYYY-MM-DD
    daysLeft: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Active", "Expiring", "Overdue"],
      default: "Active",
    },
    lastReminder: { type: String, default: "—" },
  },
  { timestamps: true }
);

export default mongoose.model("Member", memberSchema);