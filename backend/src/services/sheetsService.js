import { google } from "googleapis";

// Append a member row to Google Sheets when credentials and Sheet ID are configured
export async function syncMemberToSheet(member) {
  const sheetId = process.env.GOOGLE_SHEET_ID;
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;

  if (!sheetId || !clientEmail || !rawKey) {
    return { synced: false, reason: "Google Sheets env vars not configured" };
  }

  const auth = new google.auth.JWT(
    clientEmail,
    null,
    rawKey.replace(/\\n/g, "\n"),
    ["https://www.googleapis.com/auth/spreadsheets"]
  );

  const sheets = google.sheets({ version: "v4", auth });
  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: "Members!A:H",
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [[
        member.memberId,
        member.name,
        member.phone,
        member.plan,
        member.amount,
        member.expiryDate,
        member.status,
        new Date().toISOString(),
      ]],
    },
  });

  return { synced: true };
}