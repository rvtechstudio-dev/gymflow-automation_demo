import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import memberRoutes from "./routes/memberRoutes.js";
import { startReminderCron } from "./cron/reminderCron.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check & API routes
app.get("/api/health", (req, res) => res.json({ ok: true, service: "gymAutomation-backend" }));
app.use("/api", memberRoutes);

// Start database, cron scheduler, and HTTP server
connectDB()
  .then(() => {
    startReminderCron();
    app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });