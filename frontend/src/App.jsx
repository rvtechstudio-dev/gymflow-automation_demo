import { useEffect, useState } from "react";
import { gymApi } from "./services/gymApi";
import { addDaysToDate, calculateStatus } from "./utils/memberUtils";
import OwnerLogin from "./components/OwnerLogin";
import Navbar from "./components/Navbar";
import KpiCards from "./components/KpiCards";
import MemberTable from "./components/MemberTable";
import AddMemberModal from "./components/AddMemberModal";
import GymSettings from "./components/GymSettings";

const DEFAULT_SETTINGS = {
  gymName: "GymFlow Automation",
  ownerEmail: "owner@gymflow.local",
  cronTime: "09:00",
  alertDaysBefore: 5,
  googleSheetId: "",
  whatsappEnabled: true,
  emailEnabled: true,
  sheetsSyncEnabled: true,
};

// Root owner application managing session, members, and settings
export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  // Load members and saved gym settings from backend once owner signs in
  useEffect(() => {
    if (isAuthenticated) {
      gymApi.getMembers().then((data) => {
        if (Array.isArray(data)) setMembers(data);
      });
      gymApi.getSettings().then((savedSettings) => {
        if (savedSettings && savedSettings.gymName) {
          setSettings((prev) => ({ ...prev, ...savedSettings }));
        }
      });
    }
  }, [isAuthenticated]);

  // Handle owner login
  const handleLoginSuccess = (loggedInEmail) => {
    setSettings((prev) => ({ ...prev, ownerEmail: loggedInEmail }));
    setIsAuthenticated(true);
  };

  // Persist gym settings in MongoDB
  const handleSaveSettings = async (updated) => {
    const saved = await gymApi.saveSettings(updated);
    const nextSettings = saved && saved.gymName ? saved : updated;
    setSettings(nextSettings);
  };

  // Open modal in Add mode
  const handleOpenAdd = () => {
    setEditingMember(null);
    setIsAddOpen(true);
  };

  // Open modal in Edit mode with selected member
  const handleOpenEdit = (member) => {
    setEditingMember(member);
    setIsAddOpen(true);
  };

  // Close modal and clear editing selection
  const handleCloseModal = () => {
    setIsAddOpen(false);
    setEditingMember(null);
  };

  // Save either a newly added member or an edited existing member
  const handleSaveMember = async (memberData, isEdit) => {
    if (isEdit) {
      const updated = await gymApi.updateMember(memberData.id, memberData);
      const record = updated?.id ? updated : memberData;
      setMembers((prev) => prev.map((m) => (m.id === record.id ? record : m)));
      return;
    }

    const saved = await gymApi.createMember(memberData);
    const record = saved?.id ? saved : memberData;
    setMembers((prev) => [record, ...prev]);
  };

  // Trigger a demo WhatsApp reminder log and update lastReminder
  const handleRemind = async (member) => {
    const res = await gymApi.sendReminder(member, "WhatsApp Demo");
    const stamp = res?.lastReminder || new Date().toLocaleString("en-IN");
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, lastReminder: stamp } : m))
    );
  };

  // Extend member validity by 30 days and sync with backend
  const handleRenew = async (member) => {
    const updated = await gymApi.renewMember(member.id, 30);
    if (updated?.expiryDate) {
      setMembers((prev) => prev.map((m) => (m.id === member.id ? updated : m)));
      return;
    }

    const nextDays = Math.max(member.daysLeft, 0) + 30;
    const nextExpiry = addDaysToDate(member.expiryDate, 30);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === member.id
          ? {
              ...m,
              daysLeft: nextDays,
              expiryDate: nextExpiry,
              status: calculateStatus(nextDays),
            }
          : m
      )
    );
  };

  // Remove a member record from backend and dashboard table
  const handleDeleteMember = async (member) => {
    const confirmed = window.confirm(`Remove ${member.name} (${member.id}) from the gym list?`);
    if (!confirmed) return;

    await gymApi.deleteMember(member.id);
    setMembers((prev) => prev.filter((m) => m.id !== member.id));
  };

  // Run or simulate daily cron job across expiring and overdue members
  const handleRunCron = async () => {
    await gymApi.runDailyCron();
    const refreshed = await gymApi.getMembers();
    if (Array.isArray(refreshed)) setMembers(refreshed);
  };

  // Show Owner Login screen before rendering owner panel
  if (!isAuthenticated) {
    return (
      <OwnerLogin
        ownerEmail={settings.ownerEmail}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        gymName={settings.gymName}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAdd={handleOpenAdd}
        onRunCron={handleRunCron}
        onLogout={() => setIsAuthenticated(false)}
      />

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {activeTab === "dashboard" ? (
          <>
            <KpiCards members={members} />

            <MemberTable
              members={members}
              search={search}
              setSearch={setSearch}
              filter={filter}
              setFilter={setFilter}
              onRemind={handleRemind}
              onEdit={handleOpenEdit}
              onRenew={handleRenew}
              onDelete={handleDeleteMember}
            />
          </>
        ) : (
          <GymSettings settings={settings} onSave={handleSaveSettings} />
        )}
      </main>

      <AddMemberModal
        isOpen={isAddOpen}
        editingMember={editingMember}
        onClose={handleCloseModal}
        onSave={handleSaveMember}
      />
    </div>
  );
}