import { useState } from "react";
import { User, Mail, Building2, BookOpen, Hash, Camera, Check, AlertCircle, Plus } from "lucide-react";
import { useApp, UNIVERSITIES, FACULTIES, DEPARTMENTS, Level } from "../context/AppContext";

const LEVELS: Level[] = ["100", "200", "300", "400", "500"];

export function ProfilePage() {
  const { user, updateUser, cgpa, totalCourses, semesters } = useApp();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    displayName: user?.displayName || "",
    university: user?.university || "",
    faculty: user?.faculty || "",
    department: user?.department || "",
    level: user?.level || "100" as Level,
    matricNumber: user?.matricNumber || "",
  });
  const [saved, setSaved] = useState(false);
  const [customUniversity, setCustomUniversity] = useState(false);
  const [customFaculty, setCustomFaculty] = useState(false);
  const [customDepartment, setCustomDepartment] = useState(false);

  const faculties = FACULTIES[form.university] || FACULTIES.default;
  const departments = DEPARTMENTS[form.faculty] || DEPARTMENTS.default;

  function handleSave() {
    updateUser(form);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleCancel() {
    setForm({
      displayName: user?.displayName || "",
      university: user?.university || "",
      faculty: user?.faculty || "",
      department: user?.department || "",
      level: user?.level || "100",
      matricNumber: user?.matricNumber || "",
    });
    setEditing(false);
    setCustomUniversity(false);
    setCustomFaculty(false);
    setCustomDepartment(false);
  }

  const standing = cgpa >= 4.5 ? "First Class" : cgpa >= 3.5 ? "Second Class Upper" : cgpa >= 2.4 ? "Second Class Lower" : "Third Class";

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground">Profile</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontSize: "14px" }}>Manage your student information</p>
        </div>
        {saved && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-100 border border-green-200 text-green-700">
            <Check className="w-4 h-4" />
            <span style={{ fontSize: "13px" }}>Saved!</span>
          </div>
        )}
      </div>

      {/* Profile header */}
      <div className="p-6 rounded-xl bg-card border border-border mb-6">
        <div className="flex items-start gap-5">
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-bold" style={{ fontSize: "2rem" }}>
              {user?.displayName?.charAt(0) || "S"}
            </div>
            <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors shadow-sm">
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-foreground">{user?.displayName}</h2>
            <p className="text-muted-foreground mt-0.5" style={{ fontSize: "14px" }}>{user?.email}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20" style={{ fontSize: "12px" }}>
                {user?.level}L Student
              </span>
              <span className="px-2.5 py-1 rounded-full bg-muted border border-border text-muted-foreground" style={{ fontSize: "12px" }}>
                ID: {user?.anonymousId}
              </span>
              {user?.emailVerified && (
                <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 border border-green-200" style={{ fontSize: "12px" }}>
                  ✓ Verified
                </span>
              )}
            </div>
          </div>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition-colors flex-shrink-0"
              style={{ fontSize: "13px" }}
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "CGPA", value: cgpa.toFixed(2), sub: standing },
          { label: "Semesters", value: String(semesters.length), sub: "recorded" },
          { label: "Total Courses", value: String(totalCourses), sub: "completed" },
        ].map(({ label, value, sub }) => (
          <div key={label} className="p-4 rounded-xl bg-card border border-border text-center">
            <p className="text-muted-foreground mb-1" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
            <p className="text-foreground font-bold" style={{ fontSize: "1.5rem", fontFamily: "monospace" }}>{value}</p>
            <p className="text-muted-foreground" style={{ fontSize: "12px" }}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Profile form */}
      <div className="p-6 rounded-xl bg-card border border-border">
        <h3 className="text-foreground mb-5">Academic Information</h3>

        {editing ? (
          <div className="space-y-4">
            <div>
              <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={form.displayName}
                  onChange={(e) => setForm((f) => ({ ...f, displayName: e.target.value }))}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
                  style={{ fontSize: "14px" }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-foreground block" style={{ fontSize: "13px" }}>University</label>
                <button type="button" onClick={() => {
                  setCustomUniversity(!customUniversity);
                  if (!customUniversity) setForm((f) => ({ ...f, university: "", faculty: "", department: "" }));
                }}
                  className="text-primary hover:text-primary/80 text-xs font-medium flex items-center gap-1">
                  {customUniversity ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  {customUniversity ? "Use list" : "Enter custom"}
                </button>
              </div>
              {customUniversity ? (
                <input
                  type="text"
                  value={form.university}
                  onChange={(e) => setForm((f) => ({ ...f, university: e.target.value, faculty: "", department: "" }))}
                  placeholder="Enter your university name…"
                  className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                  style={{ fontSize: "14px" }}
                />
              ) : (
                <select
                  value={form.university}
                  onChange={(e) => setForm((f) => ({ ...f, university: e.target.value, faculty: "", department: "" }))}
                  className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
                  style={{ fontSize: "14px" }}
                >
                  <option value="">Select university…</option>
                  {UNIVERSITIES.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-foreground block" style={{ fontSize: "13px" }}>Faculty</label>
                  <button type="button" onClick={() => {
                    setCustomFaculty(!customFaculty);
                    if (!customFaculty) setForm((f) => ({ ...f, faculty: "", department: "" }));
                  }} disabled={!form.university}
                    className="text-primary hover:text-primary/80 text-xs font-medium flex items-center gap-1 disabled:opacity-50">
                    {customFaculty ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {customFaculty ? "Use list" : "Enter custom"}
                  </button>
                </div>
                {customFaculty ? (
                  <input
                    type="text"
                    value={form.faculty}
                    onChange={(e) => setForm((f) => ({ ...f, faculty: e.target.value, department: "" }))}
                    placeholder="Enter your faculty name…"
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                ) : (
                  <select
                    value={form.faculty}
                    onChange={(e) => setForm((f) => ({ ...f, faculty: e.target.value, department: "" }))}
                    disabled={!form.university}
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors disabled:opacity-50"
                    style={{ fontSize: "14px" }}
                  >
                    <option value="">Select faculty…</option>
                    {faculties.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                )}
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-foreground block" style={{ fontSize: "13px" }}>Department</label>
                  <button type="button" onClick={() => {
                    setCustomDepartment(!customDepartment);
                    if (!customDepartment) setForm((f) => ({ ...f, department: "" }));
                  }} disabled={!form.faculty}
                    className="text-primary hover:text-primary/80 text-xs font-medium flex items-center gap-1 disabled:opacity-50">
                    {customDepartment ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                    {customDepartment ? "Use list" : "Enter custom"}
                  </button>
                </div>
                {customDepartment ? (
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                    placeholder="Enter your department name…"
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                ) : (
                  <select
                    value={form.department}
                    onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                    disabled={!form.faculty}
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors disabled:opacity-50"
                    style={{ fontSize: "14px" }}
                  >
                    <option value="">Select department…</option>
                    {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Current Level</label>
                <select
                  value={form.level}
                  onChange={(e) => setForm((f) => ({ ...f, level: e.target.value as Level }))}
                  className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
                  style={{ fontSize: "14px" }}
                >
                  {LEVELS.map((l) => <option key={l} value={l}>{l} Level</option>)}
                </select>
              </div>
              <div>
                <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>
                  Matric Number <span className="text-muted-foreground">(optional)</span>
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    value={form.matricNumber}
                    onChange={(e) => setForm((f) => ({ ...f, matricNumber: e.target.value }))}
                    placeholder="e.g. 190401023"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={handleCancel} className="flex-1 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors" style={{ fontSize: "14px" }}>
                Cancel
              </button>
              <button onClick={handleSave} className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity" style={{ fontSize: "14px" }}>
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {[
              { icon: User, label: "Full Name", value: user?.displayName || "—" },
              { icon: Mail, label: "Email", value: user?.email || "—" },
              { icon: Building2, label: "University", value: user?.university || "—" },
              { icon: BookOpen, label: "Faculty", value: user?.faculty || "—" },
              { icon: BookOpen, label: "Department", value: user?.department || "—" },
              { icon: Hash, label: "Current Level", value: user?.level ? `${user.level} Level` : "—" },
              { icon: Hash, label: "Matric Number", value: user?.matricNumber || "Not provided" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 py-3 border-b border-border last:border-0">
                <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-muted-foreground w-32 flex-shrink-0" style={{ fontSize: "13px" }}>{label}</span>
                <span className="text-foreground" style={{ fontSize: "13px" }}>{value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Account info */}
      <div className="mt-6 p-6 rounded-xl bg-card border border-border">
        <h3 className="text-foreground mb-4">Account Information</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground" style={{ fontSize: "13px" }}>Account created</span>
            <span className="text-foreground" style={{ fontSize: "13px" }}>
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-NG", { year: "numeric", month: "long", day: "numeric" }) : "—"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground" style={{ fontSize: "13px" }}>Anonymous leaderboard ID</span>
            <span className="text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>{user?.anonymousId}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground" style={{ fontSize: "13px" }}>Role</span>
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize" style={{ fontSize: "12px" }}>{user?.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
