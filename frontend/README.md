# GymFlow Automation — Owner Membership & Renewal Dashboard

A full-stack MERN (MongoDB, Express.js, React, Node.js) web application built for gym owners to manage memberships, track expiring/overdue renewals, and configure automated reminder workflows from a single owner-only dashboard.

---

## Key Features

- **Owner-Exclusive Access:** Dedicated Owner Login gate (`OwnerLogin`) restricting dashboard access strictly to authorized gym owners/admins.
- **Real-Time KPI Overview:** Displays Active Members, Expiring Soon ($\le 5$ days), Overdue Renewals, and Tracked Revenue.
- **Complete Member CRUD & Quick Renewals:**
  - Add, edit, search, filter (`All`, `Expiring`, `Overdue`, `Active`), and delete gym members.
  - One-click **+30 Days Renew** action with automatic expiry date and status recalculation.
  - Input validation for names, phone numbers, email addresses, plan fees, and expiry windows.
- **Automation & Daily Cron Simulation:**
  - **Simulate Daily Cron** trigger to test automated expiry scanning on demand.
  - **WhatsApp Demo Reminder** trigger for demonstrating member renewal notifications.
- **Persistent Gym & Automation Settings:** Configure Gym Name, Owner Email, Daily Cron Time (IST), Expiring Alert Threshold, Google Sheet ID, and channel toggles—persisted directly in MongoDB.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, node-cron
- **Database:** MongoDB (Local / MongoDB Atlas)

---

## Project Structure

```text
gymAutomation/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection setup
│   │   ├── controllers/     # Member & Settings route handlers
│   │   ├── models/          # Mongoose schemas (Member, Setting)
│   │   ├── routes/          # REST API endpoints (/api/members, /api/settings, etc.)
│   │   └── server.js        # Express app entry point
│   ├── .env                 # Backend environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # OwnerLogin, Navbar, KpiCards, MemberTable, AddMemberModal, GymSettings
│   │   ├── services/        # API client (gymApi.js)
│   │   ├── utils/           # Date & validation helpers
│   │   └── App.jsx
│   ├── .env                 # Frontend environment variables
│   └── package.json
└── README.md