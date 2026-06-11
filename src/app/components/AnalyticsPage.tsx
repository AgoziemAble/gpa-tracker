import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, PieChart, Pie, Cell, Legend,
} from "recharts";
import { TrendingUp, TrendingDown, Award, Target, Minus } from "lucide-react";
import { useApp, calcGPA, getAcademicStanding, GRADE_POINTS } from "../context/AppContext";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
      <p className="text-muted-foreground mb-1" style={{ fontSize: "11px" }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>
          {p.value.toFixed(2)} {p.name}
        </p>
      ))}
    </div>
  );
};

export function AnalyticsPage() {
  const { semesters, cgpa, user } = useApp();

  const semesterData = semesters.map((s) => {
    const gpa = parseFloat(calcGPA(s.courses).toFixed(2));
    const units = s.courses.reduce((acc, c) => acc + c.unit, 0);
    return {
      name: `${s.type.charAt(0)}S ${s.level}L`,
      fullName: s.label,
      gpa,
      units,
      courses: s.courses.length,
    };
  });

  // Grade distribution across all courses
  const allCourses = semesters.flatMap((s) => s.courses);
  const gradeDist = ["A", "B", "C", "D", "E", "F"].map((g) => ({
    grade: g,
    count: allCourses.filter((c) => c.grade === g).length,
    units: allCourses.filter((c) => c.grade === g).reduce((a, c) => a + c.unit, 0),
  })).filter((g) => g.count > 0);

  const GRADE_PIE_COLORS = ["#16a34a", "#2563eb", "#ca8a04", "#ea580c", "#dc2626", "#6b7280"];

  const standing = getAcademicStanding(cgpa);
  const targetCGPA = user?.targetCGPA || 4.5;

  // Predicted CGPA if student maintains current pace
  const avgGPA = semesterData.length ? semesterData.reduce((s, d) => s + d.gpa, 0) / semesterData.length : 0;
  const remainingSemesters = Math.max(0, 10 - semesters.length);
  const currentTotalPoints = allCourses.reduce((s, c) => s + GRADE_POINTS[c.grade] * c.unit, 0);
  const currentTotalUnits = allCourses.reduce((s, c) => s + c.unit, 0);
  const avgUnitsPerSem = currentTotalUnits / Math.max(1, semesters.length);
  const predictedPoints = currentTotalPoints + remainingSemesters * avgGPA * avgUnitsPerSem;
  const predictedUnits = currentTotalUnits + remainingSemesters * avgUnitsPerSem;
  const predictedCGPA = predictedUnits ? predictedPoints / predictedUnits : cgpa;

  // Best & worst semesters
  const sorted = [...semesterData].sort((a, b) => b.gpa - a.gpa);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  // Trend direction
  const recent = semesterData.slice(-2);
  const trend = recent.length >= 2 ? recent[1].gpa - recent[0].gpa : 0;

  if (semesters.length === 0) {
    return (
      <div className="p-4 sm:p-6 max-w-6xl mx-auto">
        <h1 className="text-foreground mb-2">Analytics</h1>
        <div className="text-center py-16">
          <TrendingUp className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-foreground mb-2">No data yet</h3>
          <p className="text-muted-foreground" style={{ fontSize: "14px" }}>Add semesters and courses to see your analytics.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-0.5" style={{ fontSize: "14px" }}>
          Your academic performance across {semesters.length} semesters
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Overall CGPA",
            value: cgpa.toFixed(2),
            sub: standing.label,
            icon: Award,
            color: standing.color,
          },
          {
            label: "Best Semester",
            value: best?.gpa.toFixed(2) || "—",
            sub: best?.fullName || "",
            icon: TrendingUp,
            color: "text-green-600",
          },
          {
            label: "Lowest Semester",
            value: worst?.gpa.toFixed(2) || "—",
            sub: worst?.fullName || "",
            icon: TrendingDown,
            color: "text-orange-500",
          },
          {
            label: "Predicted CGPA",
            value: predictedCGPA.toFixed(2),
            sub: `Based on current trend`,
            icon: Target,
            color: "text-primary",
          },
        ].map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="p-5 rounded-xl bg-card border border-border">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground mb-1" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
                <p className={`font-bold ${color}`} style={{ fontSize: "1.75rem", lineHeight: 1, fontFamily: "monospace" }}>{value}</p>
                <p className="text-muted-foreground mt-1" style={{ fontSize: "12px" }}>{sub}</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-primary" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Trend insight */}
      {recent.length >= 2 && (
        <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border mb-6 ${
          trend > 0 ? "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-800" :
          trend < 0 ? "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800" :
          "bg-muted/50 border-border"
        }`}>
          {trend > 0 ? <TrendingUp className="w-4 h-4 text-green-600" /> :
           trend < 0 ? <TrendingDown className="w-4 h-4 text-red-500" /> :
           <Minus className="w-4 h-4 text-muted-foreground" />}
          <span style={{ fontSize: "13px" }} className={
            trend > 0 ? "text-green-800 dark:text-green-300" :
            trend < 0 ? "text-red-800 dark:text-red-300" : "text-muted-foreground"
          }>
            {trend > 0
              ? `GPA improved by ${trend.toFixed(2)} points from last semester. Keep it up!`
              : trend < 0
              ? `GPA dropped by ${Math.abs(trend).toFixed(2)} points. Focus on your weak areas.`
              : "GPA held steady from last semester."}
          </span>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* GPA trend line */}
        <div className="p-5 rounded-xl bg-card border border-border">
          <h3 className="text-foreground mb-1">GPA Trend</h3>
          <p className="text-muted-foreground mb-5" style={{ fontSize: "12px" }}>Semester-by-semester GPA</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={semesterData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={targetCGPA} stroke="var(--accent)" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="gpa" name="GPA" stroke="var(--primary)" strokeWidth={2.5}
                dot={{ fill: "var(--primary)", r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Semester comparison bar */}
        <div className="p-5 rounded-xl bg-card border border-border">
          <h3 className="text-foreground mb-1">Semester Comparison</h3>
          <p className="text-muted-foreground mb-5" style={{ fontSize: "12px" }}>GPA by semester</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={semesterData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="gpa" name="GPA" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Grade distribution pie */}
        <div className="p-5 rounded-xl bg-card border border-border">
          <h3 className="text-foreground mb-1">Grade Distribution</h3>
          <p className="text-muted-foreground mb-5" style={{ fontSize: "12px" }}>Across all courses</p>
          {gradeDist.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="50%" height={180}>
                <PieChart>
                  <Pie data={gradeDist} dataKey="count" nameKey="grade" cx="50%" cy="50%" outerRadius={70} label={({ grade }) => grade}>
                    {gradeDist.map((_, i) => (
                      <Cell key={i} fill={GRADE_PIE_COLORS[i % GRADE_PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val, name) => [`${val} course${Number(val) !== 1 ? "s" : ""}`, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {gradeDist.map(({ grade, count, units }, i) => (
                  <div key={grade} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: GRADE_PIE_COLORS[i % GRADE_PIE_COLORS.length] }} />
                    <span className="text-foreground font-medium" style={{ fontSize: "13px" }}>Grade {grade}</span>
                    <span className="text-muted-foreground ml-auto" style={{ fontSize: "12px" }}>{count} ({units}u)</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground" style={{ fontSize: "13px" }}>No course data.</p>
          )}
        </div>

        {/* Credit units per semester */}
        <div className="p-5 rounded-xl bg-card border border-border">
          <h3 className="text-foreground mb-1">Units per Semester</h3>
          <p className="text-muted-foreground mb-5" style={{ fontSize: "12px" }}>Credit units registered</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={semesterData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="units" name="Units" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Semester table */}
      <div className="mt-6 p-5 rounded-xl bg-card border border-border">
        <h3 className="text-foreground mb-4">Semester Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["Semester", "Courses", "Units", "GPA", "Standing", "vs Prev"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {semesterData.map((row, i) => {
                const prev = i > 0 ? semesterData[i - 1].gpa : null;
                const diff = prev !== null ? row.gpa - prev : null;
                const rowStanding = getAcademicStanding(row.gpa);
                return (
                  <tr key={row.name} className={`border-b border-border hover:bg-muted/30 transition-colors ${i === semesterData.length - 1 ? "border-0" : ""}`}>
                    <td className="px-4 py-3 text-foreground" style={{ fontSize: "13px" }}>{row.fullName}</td>
                    <td className="px-4 py-3 text-muted-foreground" style={{ fontSize: "13px" }}>{row.courses}</td>
                    <td className="px-4 py-3 text-muted-foreground" style={{ fontSize: "13px" }}>{row.units}</td>
                    <td className="px-4 py-3 text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>{row.gpa.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`${rowStanding.color}`} style={{ fontSize: "12px" }}>{rowStanding.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      {diff !== null && (
                        <span className={`flex items-center gap-1 ${diff > 0 ? "text-green-600" : diff < 0 ? "text-red-500" : "text-muted-foreground"}`} style={{ fontSize: "12px", fontFamily: "monospace" }}>
                          {diff > 0 ? <TrendingUp className="w-3 h-3" /> : diff < 0 ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                          {diff > 0 ? "+" : ""}{diff.toFixed(2)}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
