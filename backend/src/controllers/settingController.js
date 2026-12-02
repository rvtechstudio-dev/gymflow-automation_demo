import Setting from "../models/Setting.js";

const DEFAULT_PAYLOAD = {
  key: "default",
  gymName: "GymFlow Automation",
  ownerEmail: "owner@gymflow.local",
  cronTime: "09:00",
  alertDaysBefore: 5,
  googleSheetId: "",
  whatsappEnabled: true,
  emailEnabled: true,
  sheetsSyncEnabled: true,
};

// Format Setting document into clean response object
function serializeSetting(doc) {
  return {
    gymName: doc.gymName,
    ownerEmail: doc.ownerEmail,
    cronTime: doc.cronTime,
    alertDaysBefore: doc.alertDaysBefore,
    googleSheetId: doc.googleSheetId,
    whatsappEnabled: doc.whatsappEnabled,
    emailEnabled: doc.emailEnabled,
    sheetsSyncEnabled: doc.sheetsSyncEnabled,
  };
}

// GET /api/settings
export async function getSettings(req, res) {
  try {
    let doc = await Setting.findOne({ key: "default" });
    if (!doc) {
      doc = await Setting.create(DEFAULT_PAYLOAD);
    }
    res.json(serializeSetting(doc));
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

// PUT /api/settings
export async function updateSettings(req, res) {
  try {
    const {
      gymName,
      ownerEmail,
      cronTime,
      alertDaysBefore,
      googleSheetId,
      whatsappEnabled,
      emailEnabled,
      sheetsSyncEnabled,
    } = req.body || {};

    const updates = {
      ...(gymName !== undefined && { gymName: String(gymName).trim() }),
      ...(ownerEmail !== undefined && { ownerEmail: String(ownerEmail).trim() }),
      ...(cronTime !== undefined && { cronTime: String(cronTime).trim() }),
      ...(alertDaysBefore !== undefined && { alertDaysBefore: Number(alertDaysBefore) }),
      ...(googleSheetId !== undefined && { googleSheetId: String(googleSheetId).trim() }),
      ...(whatsappEnabled !== undefined && { whatsappEnabled: Boolean(whatsappEnabled) }),
      ...(emailEnabled !== undefined && { emailEnabled: Boolean(emailEnabled) }),
      ...(sheetsSyncEnabled !== undefined && { sheetsSyncEnabled: Boolean(sheetsSyncEnabled) }),
    };

    const doc = await Setting.findOneAndUpdate(
      { key: "default" },
      { $set: updates, $setOnInsert: { key: "default" } },
      { new: true, upsert: true, runValidators: true }
    );

    res.json(serializeSetting(doc));
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
}