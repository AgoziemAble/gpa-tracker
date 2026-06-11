import { useNavigate } from "react-router";
import {
  TrendingUp, BookOpen, Award, Target, Plus, ChevronRight,
  AlertTriangle, CheckCircle2, Clock,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { useApp, calcGPA, getAcademicStanding, GRADE_POINTS } from "../context/AppContext";

function StatCard({
  label, value, sub, icon: Icon, color = "text-primary",
}: {
  label: string; value: string; sub?: string; icon: React.ElementType; color?: string;
}) {
  return (
    <div className="p-5 rounded-xl bg-card border border-border hover:border-primary/20 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground mb-1" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
          <p className={`font-bold ${color}`} style={{ fontSize: "2rem", lineHeight: 1, fontFamily: "'JetBrains Mono', monospace" }}>{value}</p>
          {sub && <p className="text-muted-foreground mt-1" style={{ fontSize: "12px" }}>{sub}</p>}
        </div>
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-primary" />
        </div>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
      <p className="text-muted-foreground mb-1" style={{ fontSize: "11px" }}>{label}</p>
      <p className="text-foreground font-semibold" style={{ fontSize: "14px", fontFamily: "monospace" }}>
        {payload[0].value.toFixed(2)} GPA
      </p>
    </div>
  );
};

export function Dashboard() {
  const { user, semesters, cgpa, totalCourses, totalUnits } = useApp();
  const navigate = useNavigate();

  const semesterGPAs = semesters.map((s) => ({
    name: `${s.type.charAt(0)}S ${s.level}L`,
    gpa: parseFloat(calcGPA(s.courses).toFixed(2)),
    label: s.label,
  }));

  const standing = getAcademicStanding(cgpa);
  const targetCGPA = user?.targetCGPA || 4.5;
  const progress = Math.min((cgpa / targetCGPA) * 100, 100);

  const bestSem = [...semesters].sort((a, b) => calcGPA(b.courses) - calcGPA(a.courses))[0];
  const worstSem = [...semesters].sort((a, b) => calcGPA(a.courses) - calcGPA(b.courses))[0];

  const recentSemester = semesters[semesters.length - 1];
  const recentCourses = recentSemester?.courses || [];
  const recentGPA = calcGPA(recentCourses);

  const notifications = [
    cgpa >= 4.5 && { type: "success", msg: "You're on track for First Class Honours!" },
    cgpa < 3.5 && { type: "warning", msg: `You need ${(3.5 - cgpa).toFixed(2)} more CGPA points for Second Class Upper.` },
    !semesters.length && { type: "info", msg: "Add your first semester to start tracking." },
  ].filter(Boolean) as { type: string; msg: string }[];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground mb-0.5">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
            {user?.displayName?.split(" ")[0]} 👋
          </h1>
          <p className="text-muted-foreground" style={{ fontSize: "14px" }}>
            {user?.department} · {user?.university?.split(" ").slice(0, 3).join(" ")}
          </p>
        </div>
        <button
          onClick={() => navigate("/semesters")}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity flex-shrink-0"
          style={{ fontSize: "13px" }}
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:block">Add Semester</span>
        </button>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="mb-6 space-y-2">
          {notifications.map((n, i) => (
            <div key={i} className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${
              n.type === "success" ? "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800" :
              n.type === "warning" ? "bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30 dark:border-yellow-800" :
              "bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-800"
            }`}>
              {n.type === "success" ? <CheckCircle2 className="w-4 h-4 text-green-600" /> :
               n.type === "warning" ? <AlertTriangle className="w-4 h-4 text-yellow-600" /> :
               <Clock className="w-4 h-4 text-blue-600" />}
              <span style={{ fontSize: "13px" }} className={
                n.type === "success" ? "text-green-800 dark:text-green-300" :
                n.type === "warning" ? "text-yellow-800 dark:text-yellow-300" :
                "text-blue-800 dark:text-blue-300"
              }>{n.msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Current CGPA"
          value={cgpa.toFixed(2)}
          sub={standing.label}
          icon={Award}
          color={standing.color}
        />
        <StatCard
          label="Recent GPA"
          value={recentGPA.toFixed(2)}
          sub={recentSemester?.label || "No semesters"}
          icon={TrendingUp}
        />
        <StatCard
          label="Total Courses"
          value={String(totalCourses)}
          sub={`${totalUnits} credit units`}
          icon={BookOpen}
        />
        <StatCard
          label="Target CGPA"
          value={targetCGPA.toFixed(1)}
          sub={`${progress.toFixed(0)}% achieved`}
          icon={Target}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* GPA Trend */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-card border border-border">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-foreground">GPA Trend</h3>
              <p className="text-muted-foreground mt-0.5" style={{ fontSize: "12px" }}>Performance across all semesters</p>
            </div>
            <button
              onClick={() => navigate("/analytics")}
              className="flex items-center gap-1 text-primary hover:underline"
              style={{ fontSize: "12px" }}
            >
              Full Analytics <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {semesterGPAs.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={semesterGPAs} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={targetCGPA} stroke="var(--accent)" strokeDasharray="4 4" label={{ value: "Target", fontSize: 10, fill: "var(--accent)" }} />
                <Line
                  type="monotone" dataKey="gpa"
                  stroke="var(--primary)" strokeWidth={2.5}
                  dot={{ fill: "var(--primary)", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: "var(--primary)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground" style={{ fontSize: "13px" }}>
              No semesters yet. Add your first semester to see the trend.
            </div>
          )}
        </div>

        {/* Academic Standing & Goal */}
        <div className="space-y-4">
          {/* Standing card */}
          <div className="p-5 rounded-xl bg-card border border-border">
            <h3 className="text-foreground mb-4">Academic Standing</h3>
            <div className="space-y-2">
              {[
                { label: "First Class", min: 4.5, color: "bg-green-500" },
                { label: "2nd Upper", min: 3.5, color: "bg-blue-500" },
                { label: "2nd Lower", min: 2.4, color: "bg-yellow-500" },
                { label: "Third Class", min: 1.5, color: "bg-orange-500" },
              ].map(({ label, min, color }) => {
                const active = cgpa >= min;
                const isCurrent = label === standing.label;
                return (
                  <div key={label} className={`flex items-center gap-3 px-3 py-2 rounded-lg ${isCurrent ? "bg-primary/10 border border-primary/20" : ""}`}>
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${active ? color : "bg-border"}`} />
                    <span className={`flex-1 ${isCurrent ? "text-foreground font-medium" : "text-muted-foreground"}`} style={{ fontSize: "13px" }}>
                      {label}
                    </span>
                    <span className="text-muted-foreground" style={{ fontSize: "12px", fontFamily: "monospace" }}>
                      ≥ {min.toFixed(1)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Goal progress */}
          <div className="p-5 rounded-xl bg-card border border-border">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-foreground">Goal Progress</h3>
              <button onClick={() => navigate("/settings")} className="text-primary hover:underline" style={{ fontSize: "12px" }}>Edit</button>
            </div>
            <div className="flex items-end justify-between mb-2">
              <span className="text-muted-foreground" style={{ fontSize: "12px" }}>Current CGPA</span>
              <span className="text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>
                {cgpa.toFixed(2)} / {targetCGPA.toFixed(1)}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2 mb-3">
              <div
                className="bg-primary rounded-full h-2 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-muted-foreground" style={{ fontSize: "12px" }}>
              {progress >= 100 ? "🎉 Goal achieved!" : `${(100 - progress).toFixed(0)}% remaining to reach your target`}
            </p>
          </div>
        </div>
      </div>

      {/* Semester highlights & Recent courses */}
      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        {/* Semester highlights */}
        <div className="p-5 rounded-xl bg-card border border-border">
          <h3 className="text-foreground mb-4">Semester Highlights</h3>
          {semesters.length > 0 ? (
            <div className="space-y-3">
              {bestSem && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200 dark:bg-green-950/30 dark:border-green-800">
                  <div>
                    <p className="text-green-700 dark:text-green-300 font-medium" style={{ fontSize: "13px" }}>Best Semester</p>
                    <p className="text-green-600 dark:text-green-400" style={{ fontSize: "12px" }}>{bestSem.label}</p>
                  </div>
                  <span className="text-green-700 dark:text-green-300 font-bold" style={{ fontSize: "1.1rem", fontFamily: "monospace" }}>
                    {calcGPA(bestSem.courses).toFixed(2)}
                  </span>
                </div>
              )}
              {worstSem && worstSem.id !== bestSem?.id && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-200 dark:bg-orange-950/30 dark:border-orange-800">
                  <div>
                    <p className="text-orange-700 dark:text-orange-300 font-medium" style={{ fontSize: "13px" }}>Lowest Semester</p>
                    <p className="text-orange-600 dark:text-orange-400" style={{ fontSize: "12px" }}>{worstSem.label}</p>
                  </div>
                  <span className="text-orange-700 dark:text-orange-300 font-bold" style={{ fontSize: "1.1rem", fontFamily: "monospace" }}>
                    {calcGPA(worstSem.courses).toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                <div>
                  <p className="text-foreground font-medium" style={{ fontSize: "13px" }}>Overall CGPA</p>
                  <p className="text-muted-foreground" style={{ fontSize: "12px" }}>All {semesters.length} semesters combined</p>
                </div>
                <span className="text-foreground font-bold" style={{ fontSize: "1.1rem", fontFamily: "monospace" }}>
                  {cgpa.toFixed(2)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground" style={{ fontSize: "13px" }}>No semesters recorded yet.</p>
          )}
        </div>

        {/* Recent courses */}
        <div className="p-5 rounded-xl bg-card border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-foreground">Recent Courses</h3>
            <button onClick={() => navigate("/courses")} className="flex items-center gap-1 text-primary hover:underline" style={{ fontSize: "12px" }}>
              View all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {recentCourses.length > 0 ? (
            <div className="space-y-2">
              {recentCourses.slice(0, 5).map((course) => {
                const points = GRADE_POINTS[course.grade];
                const gradeColor = points === 5 ? "text-green-600 bg-green-100" : points === 4 ? "text-blue-600 bg-blue-100" :
                  points === 3 ? "text-yellow-600 bg-yellow-100" : points <= 2 ? "text-red-600 bg-red-100" : "text-gray-600 bg-gray-100";
                return (
                  <div key={course.id} className="flex items-center gap-3 py-2">
                    <span className={`w-7 h-7 rounded-md flex items-center justify-center font-bold flex-shrink-0 ${gradeColor}`} style={{ fontSize: "13px" }}>
                      {course.grade}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-foreground truncate" style={{ fontSize: "13px" }}>{course.title}</p>
                      <p className="text-muted-foreground" style={{ fontSize: "11px" }}>{course.code} · {course.unit} units</p>
                    </div>
                    <span className="text-muted-foreground flex-shrink-0" style={{ fontSize: "12px", fontFamily: "monospace" }}>
                      {points * course.unit} pts
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-6">
              <BookOpen className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
              <p className="text-muted-foreground" style={{ fontSize: "13px" }}>No courses yet.</p>
              <button onClick={() => navigate("/courses")} className="text-primary hover:underline mt-1" style={{ fontSize: "13px" }}>
                Add your first course
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
