import Member from "../models/Member.js";
import { syncMemberToSheet } from "../services/sheetsService.js";
import { sendMemberReminder } from "../services/notifyService.js";

// Compute remaining days and membership status from YYYY-MM-DD expiry date
function evaluateExpiry(expiryDateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);

  const daysLeft = Math.round((exp - today) / (1000 * 60 * 60 * 24));
  let status = "Active";
  if (daysLeft < 0) status = "Overdue";
  else if (daysLeft <= 5) status = "Expiring";

  return { daysLeft, status };
}

// Normalize a MongoDB Member document for frontend consumption
function serializeMember(doc) {
  return {
    id: doc.memberId,
    name: doc.name,
    phone: doc.phone,
    email: doc.email,
    plan: doc.plan,
    amount: doc.amount,
    expiryDate: doc.expiryDate,
    daysLeft: doc.daysLeft,
    status: doc.status,
    lastReminder: doc.lastReminder,
  };
}

// GET /api/members
export async function getMembers(req, res) {
  try {
    const docs = await Member.find().sort({ createdAt: -1 });
    res.json(docs.map(serializeMember));
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

// POST /api/members
export async function createMember(req, res) {
  try {
    const { id, name, phone, email, plan, amount, expiryDate, daysLeft: rawDays } = req.body;

    // Support either an explicit expiryDate or daysLeft from the modal
    let finalExpiry = expiryDate;
    if (!finalExpiry) {
      const base = new Date();
      base.setDate(base.getDate() + Number(rawDays ?? 30));
      finalExpiry = base.toISOString().slice(0, 10);
    }

    const { daysLeft, status } = evaluateExpiry(finalExpiry);

    const created = await Member.create({
      memberId: id || `M-${Math.floor(104 + Math.random() * 890)}`,
      name: String(name || "").trim(),
      phone: String(phone || "").trim(),
      email: String(email || "").trim(),
      plan: plan || "Monthly (1M)",
      amount: Number(amount) || 1500,
      expiryDate: finalExpiry,
      daysLeft,
      status,
    });

    await syncMemberToSheet(created).catch(() => {});
    res.status(201).json(serializeMember(created));
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
}

// PUT /api/members/:id
export async function updateMember(req, res) {
  try {
    const member = await Member.findOne({ memberId: req.params.id });
    if (!member) {
      return res.status(404).json({ ok: false, error: "Member not found" });
    }

    const { name, phone, email, plan, amount, expiryDate, daysLeft: rawDays } = req.body;

    let finalExpiry = expiryDate || member.expiryDate;
    if (typeof rawDays === "number" && !Number.isNaN(rawDays) && !expiryDate) {
      const base = new Date();
      base.setDate(base.getDate() + rawDays);
      finalExpiry = base.toISOString().slice(0, 10);
    }

    const calc = evaluateExpiry(finalExpiry);

    if (name !== undefined) member.name = String(name).trim();
    if (phone !== undefined) member.phone = String(phone).trim();
    if (email !== undefined) member.email = String(email).trim();
    if (plan !== undefined) member.plan = plan;
    if (amount !== undefined) member.amount = Number(amount);
    member.expiryDate = finalExpiry;
    member.daysLeft = calc.daysLeft;
    member.status = calc.status;

    await member.save();
    res.json(serializeMember(member));
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
}

// POST /api/members/:id/renew
export async function renewMember(req, res) {
  try {
    const daysToAdd = Number(req.body?.daysToAdd || 30);
    const member = await Member.findOne({ memberId: req.params.id });
    if (!member) {
      return res.status(404).json({ ok: false, error: "Member not found" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const currentExpiry = new Date(member.expiryDate);
    currentExpiry.setHours(0, 0, 0, 0);

    // Extend from current expiry if still in future, otherwise from today
    const baseDate =
      Number.isNaN(currentExpiry.getTime()) || currentExpiry < today ? today : currentExpiry;
    baseDate.setDate(baseDate.getDate() + daysToAdd);

    const nextExpiry = baseDate.toISOString().slice(0, 10);
    const calc = evaluateExpiry(nextExpiry);

    member.expiryDate = nextExpiry;
    member.daysLeft = calc.daysLeft;
    member.status = calc.status;
    await member.save();

    res.json(serializeMember(member));
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

// DELETE /api/members/:id
export async function deleteMember(req, res) {
  try {
    const deleted = await Member.findOneAndDelete({ memberId: req.params.id });
    if (!deleted) {
      return res.status(404).json({ ok: false, error: "Member not found" });
    }
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

// POST /api/reminders/send
export async function triggerReminder(req, res) {
  try {
    const { memberId, channel = "WhatsApp (Demo)" } = req.body;
    const member = await Member.findOne({ memberId });
    if (!member) {
      return res.status(404).json({ ok: false, error: "Member not found" });
    }

    const result = await sendMemberReminder(member);
    const stampedAt = new Date().toLocaleString("en-IN");
    member.lastReminder = stampedAt;
    await member.save();

    res.json({
      ok: true,
      log: `[${channel}] Reminder logged for ${member.name} (${member.phone})`,
      lastReminder: stampedAt,
      details: result,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

// Scan expiring and overdue members (used by daily cron and manual trigger)
export async function runExpiryAutomation() {
  const members = await Member.find();
  let processed = 0;

  for (const m of members) {
    const calc = evaluateExpiry(m.expiryDate);
    m.daysLeft = calc.daysLeft;
    m.status = calc.status;

    if (m.status === "Expiring" || m.status === "Overdue") {
      await sendMemberReminder(m);
      m.lastReminder = new Date().toLocaleString("en-IN");
      processed += 1;
    }
    await m.save();
  }

  return { processed, total: members.length };
}

// POST /api/cron/run
export async function runCronEndpoint(req, res) {
  try {
    const summary = await runExpiryAutomation();
    res.json({ ok: true, ...summary });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}