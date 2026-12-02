import nodemailer from "nodemailer";

// Send WhatsApp message via Meta WhatsApp Cloud API if configured
async function sendWhatsApp(phone, message) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  const cleanPhone = phone.replace(/[^\d]/g, "");

  if (!token || !phoneId || !cleanPhone) {
    return { channel: "WhatsApp", sent: false, detail: "Simulated (token/phoneId not set)" };
  }

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: cleanPhone,
      type: "text",
      text: { body: message },
    }),
  });

  return { channel: "WhatsApp", sent: res.ok, status: res.status };
}

// Send email reminder via SMTP if configured
async function sendEmail(toEmail, subject, text) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !toEmail) {
    return { channel: "Email", sent: false, detail: "Simulated (SMTP not set)" };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: false,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  await transporter.sendMail({
    from: SMTP_USER,
    to: toEmail,
    subject,
    text,
  });

  return { channel: "Email", sent: true };
}

// Dispatch renewal reminder across configured channels
export async function sendMemberReminder(member) {
  const message = `Hi ${member.name}, your ${member.plan} gym membership (${member.expiryDate}) status is ${member.status}. Please renew on time.`;
  const subject = `Gym Membership Reminder — ${member.status}`;

  const [waResult, mailResult] = await Promise.all([
    sendWhatsApp(member.phone, message),
    sendEmail(member.email, subject, message),
  ]);

  return {
    log: `[WhatsApp + Email] Reminder processed for ${member.name} (${member.phone})`,
    waResult,
    mailResult,
  };
}