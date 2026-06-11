import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Bell, Moon, Sun, Trophy, Target, Shield, Trash2, LogOut, Check, AlertTriangle,
} from "lucide-react";
import { useApp } from "../context/AppContext";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? "bg-primary" : "bg-switch-background"}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );
}

function SectionHeader({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="mb-4">
      <h3 className="text-foreground">{title}</h3>
      {desc && <p className="text-muted-foreground mt-0.5" style={{ fontSize: "13px" }}>{desc}</p>}
    </div>
  );
}

export function SettingsPage() {
  const { user, updateUser, darkMode, toggleDarkMode, logout, notifications, markNotificationRead } = useApp();
  const navigate = useNavigate();

  const [targetCGPA, setTargetCGPA] = useState(user?.targetCGPA || 4.5);
  const [targetGPA, setTargetGPA] = useState(user?.targetGPA || 4.5);
  const [leaderboard, setLeaderboard] = useState(user?.participateInLeaderboard ?? true);
  const [notifGoals, setNotifGoals] = useState(true);
  const [notifMilestones, setNotifMilestones] = useState(true);
  const [notifUpdates, setNotifUpdates] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSaveGoals() {
    updateUser({ targetCGPA, targetGPA, participateInLeaderboard: leaderboard });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const unread = notifications.filter((n) => !n.read);

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontSize: "14px" }}>Manage your preferences and account settings</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-100 border border-green-200 text-green-700">
            <Check className="w-4 h-4" />
            <span style={{ fontSize: "13px" }}>Saved!</span>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* Appearance */}
        <div className="p-6 rounded-xl bg-card border border-border">
          <SectionHeader title="Appearance" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="w-4 h-4 text-muted-foreground" /> : <Sun className="w-4 h-4 text-muted-foreground" />}
              <div>
                <p className="text-foreground" style={{ fontSize: "14px" }}>Dark Mode</p>
                <p className="text-muted-foreground" style={{ fontSize: "12px" }}>Switch between light and dark theme</p>
              </div>
            </div>
            <Toggle checked={darkMode} onChange={toggleDarkMode} />
          </div>
        </div>

        {/* Academic Goals */}
        <div className="p-6 rounded-xl bg-card border border-border">
          <SectionHeader title="Academic Goals" desc="Set targets to track your progress on the dashboard" />
          <div className="space-y-4">
            <div>
              <label className="text-foreground mb-1.5 flex items-center justify-between" style={{ fontSize: "13px" }}>
                Target CGPA
                <span className="text-primary font-semibold" style={{ fontFamily: "monospace" }}>{targetCGPA.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min={1} max={5} step={0.1}
                value={targetCGPA}
                onChange={(e) => setTargetCGPA(parseFloat(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-muted-foreground mt-1" style={{ fontSize: "11px" }}>
                <span>1.0</span><span>2.5</span><span>5.0</span>
              </div>
            </div>

            <div>
              <label className="text-foreground mb-1.5 flex items-center justify-between" style={{ fontSize: "13px" }}>
                Target GPA (per semester)
                <span className="text-primary font-semibold" style={{ fontFamily: "monospace" }}>{targetGPA.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min={1} max={5} step={0.1}
                value={targetGPA}
                onChange={(e) => setTargetGPA(parseFloat(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-muted-foreground mt-1" style={{ fontSize: "11px" }}>
                <span>1.0</span><span>2.5</span><span>5.0</span>
              </div>
            </div>

            <button
              onClick={handleSaveGoals}
              className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
              style={{ fontSize: "14px" }}
            >
              Save Goals
            </button>
          </div>
        </div>

        {/* Privacy */}
        <div className="p-6 rounded-xl bg-card border border-border">
          <SectionHeader title="Privacy" desc="Control how your data appears to others" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Trophy className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-foreground" style={{ fontSize: "14px" }}>Participate in Leaderboard</p>
                <p className="text-muted-foreground" style={{ fontSize: "12px" }}>Appear anonymously on university rankings</p>
              </div>
            </div>
            <Toggle checked={leaderboard} onChange={(v) => { setLeaderboard(v); updateUser({ participateInLeaderboard: v }); }} />
          </div>
        </div>

        {/* Notifications */}
        <div className="p-6 rounded-xl bg-card border border-border">
          <SectionHeader title="Notifications" desc="Choose which notifications to receive" />
          <div className="space-y-4">
            {[
              { label: "Semester updates", desc: "When you add or update results", state: notifUpdates, set: setNotifUpdates },
              { label: "Goal reminders", desc: "Reminders to stay on track with your targets", state: notifGoals, set: setNotifGoals },
              { label: "Academic milestones", desc: "When you achieve significant milestones", state: notifMilestones, set: setNotifMilestones },
            ].map(({ label, desc, state, set }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-foreground" style={{ fontSize: "14px" }}>{label}</p>
                    <p className="text-muted-foreground" style={{ fontSize: "12px" }}>{desc}</p>
                  </div>
                </div>
                <Toggle checked={state} onChange={set} />
              </div>
            ))}
          </div>

          {/* Unread notifications */}
          {unread.length > 0 && (
            <div className="mt-5 pt-5 border-t border-border">
              <div className="flex items-center justify-between mb-3">
                <p className="text-foreground" style={{ fontSize: "13px" }}>Unread Notifications ({unread.length})</p>
                <button
                  onClick={() => unread.forEach((n) => markNotificationRead(n.id))}
                  className="text-primary hover:underline"
                  style={{ fontSize: "12px" }}
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-2">
                {unread.map((n) => (
                  <div key={n.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground" style={{ fontSize: "13px" }}>{n.title}</p>
                      <p className="text-muted-foreground" style={{ fontSize: "12px" }}>{n.message}</p>
                    </div>
                    <button onClick={() => markNotificationRead(n.id)} className="text-muted-foreground hover:text-foreground flex-shrink-0" style={{ fontSize: "12px" }}>
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Account actions */}
        <div className="p-6 rounded-xl bg-card border border-border">
          <SectionHeader title="Account" />
          <div className="space-y-3">
            <button
              onClick={() => { logout(); navigate("/"); }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
            >
              <LogOut className="w-4 h-4 text-muted-foreground" />
              <span style={{ fontSize: "14px" }}>Sign Out</span>
            </button>
            <button
              onClick={() => setShowDelete(true)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span style={{ fontSize: "14px" }}>Delete Account</span>
            </button>
          </div>
        </div>

        {/* About */}
        <div className="p-6 rounded-xl bg-card border border-border">
          <SectionHeader title="About GPA Tracker" />
          <div className="space-y-2">
            {[
              { label: "Version", value: "1.0.0" },
              { label: "Platform", value: "Progressive Web App" },
              { label: "Grading System", value: "Nigerian 5-Point Scale" },
              { label: "Authentication", value: "Firebase Auth" },
              { label: "Database", value: "Firebase Firestore" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="text-muted-foreground" style={{ fontSize: "13px" }}>{label}</span>
                <span className="text-foreground" style={{ fontSize: "13px" }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Delete confirm modal */}
      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <h3 className="text-foreground">Delete Account?</h3>
            </div>
            <p className="text-muted-foreground mb-6" style={{ fontSize: "14px" }}>
              This will permanently delete your account and all academic records. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowDelete(false)} className="flex-1 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors" style={{ fontSize: "14px" }}>
                Cancel
              </button>
              <button
                onClick={() => { logout(); navigate("/"); }}
                className="flex-1 py-2.5 rounded-lg bg-destructive text-destructive-foreground font-medium hover:opacity-90 transition-opacity"
                style={{ fontSize: "14px" }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
