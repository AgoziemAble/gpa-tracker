import { useState } from "react";
import {
  Shield, Users, Building2, BookOpen, Trash2, Plus, Search,
  TrendingUp, AlertTriangle, CheckCircle2,
} from "lucide-react";
import { UNIVERSITIES } from "../context/AppContext";

const MOCK_STUDENTS = [
  { id: "u1", name: "Chidi Okonkwo", email: "chidi@unilag.edu.ng", university: "University of Lagos (UNILAG)", faculty: "Faculty of Science", dept: "Computer Science", cgpa: 4.63, status: "active", level: "300" },
  { id: "u2", name: "Amara Nwosu", email: "amara@oau.edu.ng", university: "Obafemi Awolowo University (OAU)", faculty: "Faculty of Engineering & Technology", dept: "Electrical Engineering", cgpa: 4.21, status: "active", level: "400" },
  { id: "u3", name: "Kemi Adeyemi", email: "kemi@ui.edu.ng", university: "University of Ibadan (UI)", faculty: "Faculty of Arts", dept: "English", cgpa: 3.85, status: "active", level: "200" },
  { id: "u4", name: "Tunde Fashola", email: "tunde@unilag.edu.ng", university: "University of Lagos (UNILAG)", faculty: "Faculty of Business Administration", dept: "Accounting", cgpa: 2.10, status: "flagged", level: "300" },
  { id: "u5", name: "Grace Obi", email: "grace@futa.edu.ng", university: "Federal University of Technology Akure (FUTA)", faculty: "Faculty of Engineering", dept: "Civil Engineering", cgpa: 4.45, status: "active", level: "400" },
];

export function AdminDashboard() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"students" | "universities" | "leaderboard">("students");
  const [universities, setUniversities] = useState(UNIVERSITIES.slice(0, 8));
  const [newUni, setNewUni] = useState("");

  const filtered = MOCK_STUDENTS.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.university.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    { label: "Total Students", value: "12,418", change: "+142 this week", icon: Users, color: "text-primary" },
    { label: "Universities", value: String(universities.length), change: "Registered", icon: Building2, color: "text-blue-600" },
    { label: "Avg CGPA", value: "3.47", change: "+0.03 this month", icon: TrendingUp, color: "text-green-600" },
    { label: "Flagged Accounts", value: "7", change: "Needs review", icon: AlertTriangle, color: "text-orange-500" },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <Shield className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground" style={{ fontSize: "14px" }}>Manage universities, students, and leaderboards</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(({ label, value, change, icon: Icon, color }) => (
          <div key={label} className="p-5 rounded-xl bg-card border border-border">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground mb-1" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
                <p className={`font-bold ${color}`} style={{ fontSize: "1.75rem", lineHeight: 1, fontFamily: "monospace" }}>{value}</p>
                <p className="text-muted-foreground mt-1" style={{ fontSize: "12px" }}>{change}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border mb-6">
        {(["students", "universities", "leaderboard"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-3 capitalize transition-colors border-b-2 -mb-px ${
              activeTab === tab ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            style={{ fontSize: "14px" }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Students */}
      {activeTab === "students" && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students by name, email, or university…"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
                style={{ fontSize: "14px" }}
              />
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="hidden sm:grid grid-cols-12 gap-3 px-5 py-3 border-b border-border bg-muted/30">
              {["Student", "University", "CGPA", "Level", "Status", "Actions"].map((h) => (
                <div key={h} className={`text-muted-foreground ${h === "CGPA" || h === "Level" ? "col-span-1" : h === "Student" || h === "University" ? "col-span-3" : "col-span-2"}`}
                  style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {h}
                </div>
              ))}
            </div>

            {filtered.map((student, i) => (
              <div
                key={student.id}
                className={`grid grid-cols-12 gap-3 items-center px-5 py-4 border-b border-border last:border-0 hover:bg-muted/20 transition-colors ${student.status === "flagged" ? "bg-orange-50/50 dark:bg-orange-950/10" : ""}`}
              >
                <div className="col-span-12 sm:col-span-3">
                  <p className="text-foreground font-medium" style={{ fontSize: "13px" }}>{student.name}</p>
                  <p className="text-muted-foreground" style={{ fontSize: "11px" }}>{student.email}</p>
                </div>
                <div className="hidden sm:block sm:col-span-3">
                  <p className="text-foreground" style={{ fontSize: "12px" }}>{student.university.split("(")[0].trim()}</p>
                  <p className="text-muted-foreground" style={{ fontSize: "11px" }}>{student.dept}</p>
                </div>
                <div className="hidden sm:block sm:col-span-1 text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>
                  {student.cgpa.toFixed(2)}
                </div>
                <div className="hidden sm:block sm:col-span-1 text-muted-foreground" style={{ fontSize: "13px" }}>
                  {student.level}L
                </div>
                <div className="hidden sm:block sm:col-span-2">
                  <span className={`px-2.5 py-1 rounded-full ${
                    student.status === "active" ? "bg-green-100 text-green-700 border border-green-200" : "bg-orange-100 text-orange-700 border border-orange-200"
                  }`} style={{ fontSize: "12px" }}>
                    {student.status}
                  </span>
                </div>
                <div className="hidden sm:flex sm:col-span-2 gap-2">
                  <button className="p-1.5 rounded-md text-muted-foreground hover:text-green-600 hover:bg-green-100 transition-colors" title="Verify">
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors" title="Remove">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Universities */}
      {activeTab === "universities" && (
        <div>
          <div className="flex gap-3 mb-5">
            <input
              value={newUni}
              onChange={(e) => setNewUni(e.target.value)}
              placeholder="Add new university name…"
              className="flex-1 px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
              style={{ fontSize: "14px" }}
            />
            <button
              onClick={() => {
                if (newUni.trim()) {
                  setUniversities((prev) => [...prev, newUni.trim()]);
                  setNewUni("");
                }
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              style={{ fontSize: "14px" }}
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>

          <div className="space-y-2">
            {universities.map((uni, i) => (
              <div key={uni} className="flex items-center justify-between px-5 py-4 rounded-xl bg-card border border-border hover:border-primary/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-foreground" style={{ fontSize: "14px" }}>{uni}</span>
                </div>
                <button
                  onClick={() => setUniversities((prev) => prev.filter((_, j) => j !== i))}
                  className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leaderboard moderation */}
      {activeTab === "leaderboard" && (
        <div>
          <div className="p-5 rounded-xl bg-muted/50 border border-border mb-5">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-4 h-4 text-primary" />
              <p className="text-foreground font-medium" style={{ fontSize: "14px" }}>Leaderboard Moderation</p>
            </div>
            <p className="text-muted-foreground" style={{ fontSize: "13px" }}>
              Review and moderate leaderboard entries. Entries with suspicious GPA patterns or duplicate accounts can be removed here.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 gap-3 px-5 py-3 border-b border-border bg-muted/30">
              {["Rank", "Anonymous ID", "CGPA", "Faculty", "Level", "Action"].map((h, i) => (
                <div key={h} className={`text-muted-foreground ${i === 0 || i === 5 ? "col-span-1" : i === 2 || i === 4 ? "col-span-1" : i === 3 ? "col-span-4" : "col-span-4"}`}
                  style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {h}
                </div>
              ))}
            </div>

            {MOCK_STUDENTS.sort((a, b) => b.cgpa - a.cgpa).map((s, i) => (
              <div key={s.id} className="grid grid-cols-12 gap-3 items-center px-5 py-4 border-b border-border last:border-0 hover:bg-muted/20 transition-colors">
                <div className="col-span-1 text-muted-foreground font-medium" style={{ fontSize: "13px" }}>#{i + 1}</div>
                <div className="col-span-4 text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>
                  {s.id.toUpperCase().padStart(5, "0")}
                </div>
                <div className="col-span-1 text-foreground font-bold" style={{ fontSize: "13px", fontFamily: "monospace" }}>{s.cgpa.toFixed(2)}</div>
                <div className="col-span-4 text-muted-foreground" style={{ fontSize: "12px" }}>{s.faculty.replace("Faculty of ", "")}</div>
                <div className="col-span-1 text-muted-foreground" style={{ fontSize: "12px" }}>{s.level}L</div>
                <div className="col-span-1">
                  <button className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
