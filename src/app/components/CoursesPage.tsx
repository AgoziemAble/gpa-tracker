import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { Plus, Trash2, Edit2, BookOpen, X, Save } from "lucide-react";
import { useApp, Course, Grade, GRADE_POINTS, GRADE_LABELS } from "../context/AppContext";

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

function CourseModal({
  semesterId, course, onClose,
}: {
  semesterId: string; course?: Course; onClose: () => void;
}) {
  const { addCourse, updateCourse } = useApp();
  const [form, setForm] = useState({
    code: course?.code || "",
    title: course?.title || "",
    unit: course?.unit || 3,
    grade: course?.grade || "B" as Grade,
  });
  const [error, setError] = useState("");

  function handleSave() {
    if (!form.code.trim()) return setError("Course code is required.");
    if (!form.title.trim()) return setError("Course title is required.");
    if (course) {
      updateCourse(semesterId, course.id, form);
    } else {
      addCourse(semesterId, form);
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="text-foreground">{course ? "Edit Course" : "Add Course"}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <p className="text-destructive" style={{ fontSize: "13px" }}>{error}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Course Code</label>
              <input
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                placeholder="e.g. CSC301"
                maxLength={10}
                className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
                style={{ fontSize: "14px" }}
              />
            </div>
            <div>
              <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Credit Units</label>
              <select
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: parseInt(e.target.value) }))}
                className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
                style={{ fontSize: "14px" }}
              >
                {UNITS.map((u) => <option key={u} value={u}>{u} unit{u !== 1 ? "s" : ""}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Course Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Software Engineering II"
              className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 transition-colors"
              style={{ fontSize: "14px" }}
            />
          </div>

          <div>
            <label className="text-foreground mb-2 block" style={{ fontSize: "13px" }}>Grade</label>
            <div className="grid grid-cols-6 gap-2">
              {GRADES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, grade: g }))}
                  className={`py-2 rounded-lg border font-bold transition-all ${
                    form.grade === g
                      ? `${GRADE_COLORS[g]} ring-2 ring-offset-1 ring-primary/40`
                      : "border-border text-muted-foreground hover:border-primary/40 bg-muted/30"
                  }`}
                  style={{ fontSize: "15px" }}
                  title={GRADE_LABELS[g]}
                >
                  {g}
                </button>
              ))}
            </div>
            <p className="text-muted-foreground mt-2" style={{ fontSize: "12px" }}>
              {GRADE_LABELS[form.grade]} · {GRADE_POINTS[form.grade]} points × {form.unit} units = {GRADE_POINTS[form.grade] * form.unit} quality points
            </p>
          </div>
        </div>
        <div className="flex gap-3 p-5 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors" style={{ fontSize: "14px" }}>
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity" style={{ fontSize: "14px" }}>
            <Save className="w-4 h-4" />
            {course ? "Save Changes" : "Add Course"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CoursesPage() {
  const { semesters, deleteCourse, calcGPA: _cGPA } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSemId, setSelectedSemId] = useState(searchParams.get("semester") || semesters[0]?.id || "");
  const [showModal, setShowModal] = useState(false);
  const [editCourse, setEditCourse] = useState<Course | undefined>(undefined);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("semester")) setSelectedSemId(searchParams.get("semester")!);
  }, [searchParams]);

  const semester = semesters.find((s) => s.id === selectedSemId);
  const courses = semester?.courses || [];
  const totalUnits = courses.reduce((s, c) => s + c.unit, 0);
  const totalPoints = courses.reduce((s, c) => s + GRADE_POINTS[c.grade] * c.unit, 0);
  const gpa = totalUnits ? totalPoints / totalUnits : 0;

  function openAdd() {
    setEditCourse(undefined);
    setShowModal(true);
  }

  function openEdit(course: Course) {
    setEditCourse(course);
    setShowModal(true);
  }

  if (semesters.length === 0) {
    return (
      <div className="p-4 sm:p-6 max-w-5xl mx-auto">
        <h1 className="text-foreground mb-2">Courses</h1>
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-foreground mb-2">No semesters found</h3>
          <p className="text-muted-foreground" style={{ fontSize: "14px" }}>Create a semester first before adding courses.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground">Courses</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontSize: "14px" }}>
            {courses.length} course{courses.length !== 1 ? "s" : ""} · {totalUnits} units
          </p>
        </div>
        {selectedSemId && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            style={{ fontSize: "13px" }}
          >
            <Plus className="w-4 h-4" />
            Add Course
          </button>
        )}
      </div>

      {/* Semester selector */}
      <div className="mb-6">
        <div className="flex gap-2 flex-wrap">
          {semesters.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSemId(s.id)}
              className={`px-3 py-1.5 rounded-lg border transition-colors ${
                selectedSemId === s.id
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:border-primary/40"
              }`}
              style={{ fontSize: "13px" }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* GPA summary for selected semester */}
      {courses.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-xl bg-card border border-border text-center">
            <p className="text-muted-foreground mb-1" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Semester GPA</p>
            <p className="text-foreground font-bold" style={{ fontSize: "1.75rem", fontFamily: "monospace" }}>{gpa.toFixed(2)}</p>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border text-center">
            <p className="text-muted-foreground mb-1" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Total Units</p>
            <p className="text-foreground font-bold" style={{ fontSize: "1.75rem", fontFamily: "monospace" }}>{totalUnits}</p>
          </div>
          <div className="p-4 rounded-xl bg-card border border-border text-center">
            <p className="text-muted-foreground mb-1" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Quality Points</p>
            <p className="text-foreground font-bold" style={{ fontSize: "1.75rem", fontFamily: "monospace" }}>{totalPoints}</p>
          </div>
        </div>
      )}

      {/* Course list */}
      {courses.length > 0 ? (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="hidden sm:grid grid-cols-12 gap-3 px-5 py-3 border-b border-border bg-muted/30">
            <div className="col-span-2 text-muted-foreground" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Code</div>
            <div className="col-span-4 text-muted-foreground" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Title</div>
            <div className="col-span-1 text-center text-muted-foreground" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Units</div>
            <div className="col-span-1 text-center text-muted-foreground" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Grade</div>
            <div className="col-span-2 text-center text-muted-foreground" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Points</div>
            <div className="col-span-2 text-center text-muted-foreground" style={{ fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Actions</div>
          </div>
          {courses.map((course, i) => {
            const qp = GRADE_POINTS[course.grade] * course.unit;
            return (
              <div
                key={course.id}
                className={`flex sm:grid sm:grid-cols-12 sm:gap-3 items-center px-5 py-4 gap-3 ${i > 0 ? "border-t border-border" : ""} hover:bg-muted/30 transition-colors`}
              >
                <div className="sm:col-span-2">
                  <span className="text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>{course.code}</span>
                </div>
                <div className="sm:col-span-4 flex-1 min-w-0">
                  <p className="text-foreground truncate" style={{ fontSize: "13px" }}>{course.title}</p>
                  <p className="text-muted-foreground sm:hidden" style={{ fontSize: "11px" }}>{course.unit} units</p>
                </div>
                <div className="hidden sm:flex sm:col-span-1 justify-center">
                  <span className="text-muted-foreground" style={{ fontSize: "13px" }}>{course.unit}</span>
                </div>
                <div className="sm:col-span-1 flex justify-center">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold border ${GRADE_COLORS[course.grade]}`} style={{ fontSize: "14px" }}>
                    {course.grade}
                  </span>
                </div>
                <div className="hidden sm:flex sm:col-span-2 justify-center">
                  <span className="text-foreground" style={{ fontSize: "13px", fontFamily: "monospace" }}>{qp}</span>
                </div>
                <div className="sm:col-span-2 flex justify-end sm:justify-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => openEdit(course)}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingId(course.id)}
                    className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          {/* Footer row */}
          <div className="hidden sm:grid grid-cols-12 gap-3 px-5 py-3 border-t border-border bg-muted/30">
            <div className="col-span-6 text-foreground font-medium" style={{ fontSize: "13px" }}>Total</div>
            <div className="col-span-1 text-center text-foreground font-semibold" style={{ fontSize: "13px" }}>{totalUnits}</div>
            <div className="col-span-1" />
            <div className="col-span-2 text-center text-foreground font-semibold" style={{ fontSize: "13px" }}>{totalPoints}</div>
            <div className="col-span-2" />
          </div>
        </div>
      ) : (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-foreground mb-2">No courses in this semester</h3>
          <p className="text-muted-foreground mb-6" style={{ fontSize: "14px" }}>Add your courses to calculate GPA.</p>
          <button onClick={openAdd} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity" style={{ fontSize: "14px" }}>
            <Plus className="w-4 h-4" />
            Add First Course
          </button>
        </div>
      )}

      {showModal && selectedSemId && (
        <CourseModal semesterId={selectedSemId} course={editCourse} onClose={() => setShowModal(false)} />
      )}

      {/* Delete confirm */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="text-foreground mb-2">Delete Course?</h3>
            <p className="text-muted-foreground mb-6" style={{ fontSize: "14px" }}>This course will be permanently removed from this semester.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeletingId(null)} className="flex-1 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors" style={{ fontSize: "14px" }}>Cancel</button>
              <button
                onClick={() => { deleteCourse(selectedSemId, deletingId); setDeletingId(null); }}
                className="flex-1 py-2.5 rounded-lg bg-destructive text-destructive-foreground font-medium hover:opacity-90 transition-opacity"
                style={{ fontSize: "14px" }}
              >Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
