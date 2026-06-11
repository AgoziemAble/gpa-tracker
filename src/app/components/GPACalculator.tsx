import { useState } from "react";
import { Plus, Trash2, Calculator, RefreshCw } from "lucide-react";
import { Grade, GRADE_POINTS, GRADE_LABELS, calcGPA, getAcademicStanding } from "../context/AppContext";

interface CalcCourse {
  id: string;
  code: string;
  unit: number;
  grade: Grade;
}

const GRADES: Grade[] = ["A", "B", "C", "D", "E", "F"];
const UNITS = [1, 2, 3, 4, 5, 6];

const GRADE_COLORS: Record<Grade, string> = {
  A: "bg-green-100 text-green-700 border-green-200",
  B: "bg-blue-100 text-blue-700 border-blue-200",
  C: "bg-yellow-100 text-yellow-700 border-yellow-200",
  D: "bg-orange-100 text-orange-700 border-orange-200",
  E: "bg-red-100 text-red-700 border-red-200",
  F: "bg-gray-100 text-gray-600 border-gray-200",
};

const DEFAULT_COURSES: CalcCourse[] = [
  { id: "1", code: "Course 1", unit: 3, grade: "A" },
  { id: "2", code: "Course 2", unit: 3, grade: "B" },
  { id: "3", code: "Course 3", unit: 3, grade: "A" },
];

function genId() {
  return Math.random().toString(36).slice(2, 8);
}

export function GPACalculator() {
  const [courses, setCourses] = useState<CalcCourse[]>(DEFAULT_COURSES);

  function addCourse() {
    setCourses((prev) => [...prev, { id: genId(), code: `Course ${prev.length + 1}`, unit: 3, grade: "B" }]);
  }

  function removeCourse(id: string) {
    setCourses((prev) => prev.filter((c) => c.id !== id));
  }

  function updateCourse(id: string, field: keyof CalcCourse, value: string | number) {
    setCourses((prev) => prev.map((c) => c.id === id ? { ...c, [field]: value } : c));
  }

  function reset() {
    setCourses(DEFAULT_COURSES);
  }

  const totalUnits = courses.reduce((s, c) => s + c.unit, 0);
  const totalPoints = courses.reduce((s, c) => s + GRADE_POINTS[c.grade] * c.unit, 0);
  const gpa = totalUnits ? totalPoints / totalUnits : 0;
  const standing = getAcademicStanding(gpa);

  // What grade do I need?
  const [targetGPA, setTargetGPA] = useState(4.5);
  const [targetUnits, setTargetUnits] = useState(15);
  const neededPoints = targetGPA * (totalUnits + targetUnits) - totalPoints;
  const neededGPA = targetUnits ? neededPoints / targetUnits : 0;
  const neededGrade = neededGPA >= 5 ? "Impossible" : neededGPA >= 4.5 ? "All A's" : neededGPA >= 3.5 ? "Mostly B's" : neededGPA >= 2.5 ? "Mix of B's & C's" : neededGPA >= 1.5 ? "C's minimum" : "Any grade works";

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground">GPA Calculator</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontSize: "14px" }}>Calculate your GPA instantly using the Nigerian 5-point scale</p>
        </div>
        <button
          onClick={reset}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          style={{ fontSize: "13px" }}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Course input table */}
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-border bg-muted/30">
              <div className="col-span-4 text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Course</div>
              <div className="col-span-2 text-center text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Units</div>
              <div className="col-span-4 text-center text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Grade</div>
              <div className="col-span-2 text-center text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>QP</div>
            </div>

            {courses.map((course) => (
              <div key={course.id} className="grid grid-cols-12 gap-2 items-center px-4 py-3 border-b border-border hover:bg-muted/20 transition-colors">
                <div className="col-span-4">
                  <input
                    value={course.code}
                    onChange={(e) => updateCourse(course.id, "code", e.target.value)}
                    className="w-full px-2 py-1.5 rounded-md bg-input-background border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring/30 transition-colors"
                    style={{ fontSize: "13px" }}
                  />
                </div>
                <div className="col-span-2">
                  <select
                    value={course.unit}
                    onChange={(e) => updateCourse(course.id, "unit", parseInt(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-md bg-input-background border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring/30 transition-colors text-center"
                    style={{ fontSize: "13px" }}
                  >
                    {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="col-span-4 flex gap-1 justify-center flex-wrap">
                  {GRADES.map((g) => (
                    <button
                      key={g}
                      onClick={() => updateCourse(course.id, "grade", g)}
                      className={`w-7 h-7 rounded-md font-bold border transition-all ${
                        course.grade === g ? `${GRADE_COLORS[g]} ring-1 ring-primary/30` : "border-border text-muted-foreground hover:border-primary/30 bg-muted/20"
                      }`}
                      style={{ fontSize: "12px" }}
                      title={GRADE_LABELS[g]}
                    >
                      {g}
                    </button>
                  ))}
                </div>
                <div className="col-span-1 text-center text-foreground" style={{ fontSize: "13px", fontFamily: "monospace" }}>
                  {GRADE_POINTS[course.grade] * course.unit}
                </div>
                <div className="col-span-1 flex justify-end">
                  {courses.length > 1 && (
                    <button
                      onClick={() => removeCourse(course.id)}
                      className="p-1 rounded text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="grid grid-cols-12 gap-2 px-4 py-3 border-t border-border bg-muted/20">
              <div className="col-span-4 text-foreground font-medium" style={{ fontSize: "13px" }}>Total</div>
              <div className="col-span-2 text-center text-foreground font-semibold" style={{ fontSize: "13px" }}>{totalUnits}</div>
              <div className="col-span-4" />
              <div className="col-span-1 text-center text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>{totalPoints}</div>
              <div className="col-span-1" />
            </div>
          </div>

          <button
            onClick={addCourse}
            className="mt-3 flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-border text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors w-full justify-center"
            style={{ fontSize: "13px" }}
          >
            <Plus className="w-4 h-4" />
            Add Course
          </button>

          {/* Grade reference */}
          <div className="mt-6 p-4 rounded-xl bg-card border border-border">
            <h3 className="text-foreground mb-3" style={{ fontSize: "14px" }}>Grade Reference (5-Point Scale)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GRADES.map((g) => (
                <div key={g} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold border flex-shrink-0 ${GRADE_COLORS[g]}`} style={{ fontSize: "14px" }}>
                    {g}
                  </span>
                  <div>
                    <p className="text-foreground" style={{ fontSize: "12px" }}>{GRADE_POINTS[g]} points</p>
                    <p className="text-muted-foreground" style={{ fontSize: "11px" }}>{GRADE_LABELS[g].split(" (")[1]?.replace(")", "") || ""}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Results panel */}
        <div className="space-y-4">
          {/* GPA result */}
          <div className="p-5 rounded-xl bg-primary text-primary-foreground">
            <p className="text-primary-foreground/70 mb-2" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em" }}>Calculated GPA</p>
            <p className="font-bold mb-1" style={{ fontSize: "3rem", lineHeight: 1, fontFamily: "monospace" }}>
              {gpa.toFixed(2)}
            </p>
            <p className="text-primary-foreground/80" style={{ fontSize: "14px" }}>{standing.label}</p>
            <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-2 gap-3">
              <div>
                <p className="text-primary-foreground/60" style={{ fontSize: "11px" }}>Total Units</p>
                <p className="text-primary-foreground font-semibold" style={{ fontSize: "15px", fontFamily: "monospace" }}>{totalUnits}</p>
              </div>
              <div>
                <p className="text-primary-foreground/60" style={{ fontSize: "11px" }}>Quality Points</p>
                <p className="text-primary-foreground font-semibold" style={{ fontSize: "15px", fontFamily: "monospace" }}>{totalPoints}</p>
              </div>
            </div>
          </div>

          {/* GPA scale */}
          <div className="p-5 rounded-xl bg-card border border-border">
            <h3 className="text-foreground mb-3" style={{ fontSize: "14px" }}>Classification Scale</h3>
            <div className="space-y-2">
              {[
                { label: "First Class", range: "4.50 – 5.00", color: "bg-green-500" },
                { label: "Second Class Upper", range: "3.50 – 4.49", color: "bg-blue-500" },
                { label: "Second Class Lower", range: "2.40 – 3.49", color: "bg-yellow-500" },
                { label: "Third Class", range: "1.50 – 2.39", color: "bg-orange-500" },
                { label: "Pass", range: "1.00 – 1.49", color: "bg-red-400" },
                { label: "Fail", range: "0.00 – 0.99", color: "bg-gray-400" },
              ].map(({ label, range, color }) => {
                const minVal = parseFloat(range.split("–")[0].trim());
                const isActive = label === standing.label;
                return (
                  <div key={label} className={`flex items-center gap-3 px-3 py-2 rounded-lg ${isActive ? "bg-primary/10 border border-primary/20" : ""}`}>
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${gpa >= minVal ? color : "bg-border"}`} />
                    <span className={`flex-1 ${isActive ? "text-foreground font-medium" : "text-muted-foreground"}`} style={{ fontSize: "12px" }}>{label}</span>
                    <span className="text-muted-foreground" style={{ fontSize: "11px", fontFamily: "monospace" }}>{range}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* What grade do I need */}
          <div className="p-5 rounded-xl bg-card border border-border">
            <h3 className="text-foreground mb-4" style={{ fontSize: "14px" }}>What Grade Do I Need?</h3>
            <div className="space-y-3">
              <div>
                <label className="text-muted-foreground mb-1.5 block" style={{ fontSize: "12px" }}>Target CGPA</label>
                <input
                  type="number"
                  value={targetGPA}
                  onChange={(e) => setTargetGPA(Math.min(5, Math.max(0, parseFloat(e.target.value) || 0)))}
                  min={0} max={5} step={0.1}
                  className="w-full px-3 py-2 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring/30 transition-colors"
                  style={{ fontSize: "14px" }}
                />
              </div>
              <div>
                <label className="text-muted-foreground mb-1.5 block" style={{ fontSize: "12px" }}>Next semester units</label>
                <input
                  type="number"
                  value={targetUnits}
                  onChange={(e) => setTargetUnits(Math.max(1, parseInt(e.target.value) || 1))}
                  min={1} max={30}
                  className="w-full px-3 py-2 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-1 focus:ring-ring/30 transition-colors"
                  style={{ fontSize: "14px" }}
                />
              </div>
              <div className={`p-3 rounded-lg border ${neededGPA > 5 ? "bg-destructive/10 border-destructive/20" : "bg-muted/50 border-border"}`}>
                <p className="text-muted-foreground mb-1" style={{ fontSize: "11px" }}>Required GPA next semester</p>
                <p className={`font-bold ${neededGPA > 5 ? "text-destructive" : "text-foreground"}`} style={{ fontSize: "1.25rem", fontFamily: "monospace" }}>
                  {neededGPA > 5 ? "Not Achievable" : neededGPA.toFixed(2)}
                </p>
                <p className="text-muted-foreground mt-1" style={{ fontSize: "12px" }}>{neededGrade}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
