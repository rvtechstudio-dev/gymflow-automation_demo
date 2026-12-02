import cron from "node-cron";
import { runExpiryAutomation } from "../controllers/memberController.js";

// Schedule daily reminder check at 09:00 AM IST
export function startReminderCron() {
  cron.schedule(
    "0 9 * * *",
    async () => {
      try {
        const result = await runExpiryAutomation();
        console.log("Daily cron executed:", result);
      } catch (err) {
        console.error("Daily cron failed:", err.message);
      }
    },
    { timezone: "Asia/Kolkata" }
  );
}