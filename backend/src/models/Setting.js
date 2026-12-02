import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    gymName: { type: String, required: true, trim: true, default: "GymFlow Automation" },
    ownerEmail: { type: String, required: true, trim: true, default: "owner@gymflow.local" },
    cronTime: { type: String, required: true, default: "09:00" },
    alertDaysBefore: { type: Number, required: true, default: 5 },
    googleSheetId: { type: String, trim: true, default: "" },
    whatsappEnabled: { type: Boolean, default: true },
    emailEnabled: { type: Boolean, default: true },
    sheetsSyncEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);