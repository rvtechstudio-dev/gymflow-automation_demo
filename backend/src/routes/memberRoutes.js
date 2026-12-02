import { Router } from "express";
import {
  getMembers,
  createMember,
  updateMember,
  renewMember,
  deleteMember,
  triggerReminder,
  runCronEndpoint,
} from "../controllers/memberController.js";
import { getSettings, updateSettings } from "../controllers/settingController.js";

const router = Router();

// Gym settings endpoints
router.get("/settings", getSettings);
router.put("/settings", updateSettings);

// Member CRUD, renewal, reminder, and cron endpoints
router.get("/members", getMembers);
router.post("/members", createMember);
router.put("/members/:id", updateMember);
router.post("/members/:id/renew", renewMember);
router.delete("/members/:id", deleteMember);
router.post("/reminders/send", triggerReminder);
router.post("/cron/run", runCronEndpoint);

export default router;