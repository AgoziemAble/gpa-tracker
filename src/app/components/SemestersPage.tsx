import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Plus, Trash2, Edit2, Archive, ArchiveRestore, BookOpen,
  ChevronRight, Calendar, CheckCircle2, X,
} from "lucide-react";
import { useApp, calcGPA, Level, SemesterType, getAcademicStanding } from "../context/AppContext";

const LEVELS: Level[] = ["100", "200", "300", "400", "500"];
const SEMESTER_TYPES: SemesterType[] = ["First", "Second"];

function AddSemesterModal({ onClose }: { onClose: () => void }) {
  const { addSemester, semesters } = useApp();
  const [level, setLevel] = useState<Level>("100");
  const [type, setType] = useState<SemesterType>("First");
  const [error, setError] = useState("");

  function handleAdd() {
    const label = `${type} Semester ${level}L`;
    if (semesters.some((s) => s.label === label && !s.archived)) {
      return setError(`${label} already exists.`);
    }
    addSemester({ level, type, label, archived: false });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-sm">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h3 className="text-foreground">Add Semester</h3>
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
          <div>
            <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as Level)}
              className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
              style={{ fontSize: "14px" }}
            >
              {LEVELS.map((l) => <option key={l} value={l}>{l} Level</option>)}
            </select>
          </div>
          <div>
            <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Semester</label>
            <div className="grid grid-cols-2 gap-2">
              {SEMESTER_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`py-2.5 rounded-lg border font-medium transition-colors ${
                    type === t ? "bg-primary text-primary-foreground border-primary" : "bg-input-background text-foreground border-border hover:border-primary/40"
                  }`}
                  style={{ fontSize: "14px" }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-muted/50 border border-border">
            <p className="text-foreground font-medium" style={{ fontSize: "13px" }}>
              {type} Semester {level}L
            </p>
          </div>
        </div>
        <div className="flex gap-3 p-5 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors" style={{ fontSize: "14px" }}>
            Cancel
          </button>
          <button onClick={handleAdd} className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity" style={{ fontSize: "14px" }}>
            Add Semester
          </button>
        </div>
      </div>
    </div>
  );
}

export function SemestersPage() {
  const { semesters, deleteSemester, updateSemester } = useApp();
  const navigate = useNavigate();
  const [showAdd, setShowAdd] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const active = semesters.filter((s) => !s.archived);
  const archived = semesters.filter((s) => s.archived);

  function SemesterCard({ semester }: { semester: typeof semesters[0] }) {
    const gpa = calcGPA(semester.courses);
    const standing = getAcademicStanding(gpa);
    const totalUnits = semester.courses.reduce((s, c) => s + c.unit, 0);

    return (
      <div className={`p-5 rounded-xl bg-card border transition-all duration-150 hover:border-primary/30 group ${semester.archived ? "opacity-60 border-border" : "border-border"}`}>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="text-foreground" style={{ fontSize: "15px" }}>{semester.label}</h3>
              {semester.archived && (
                <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground" style={{ fontSize: "11px" }}>Archived</span>
              )}
            </div>
            <p className="text-muted-foreground" style={{ fontSize: "12px" }}>
              {semester.courses.length} courses · {totalUnits} units
            </p>
          </div>
          <div className="text-right">
            <p className={`font-bold ${standing.color}`} style={{ fontSize: "1.5rem", lineHeight: 1, fontFamily: "monospace" }}>
              {gpa.toFixed(2)}
            </p>
            <p className="text-muted-foreground" style={{ fontSize: "11px" }}>GPA</p>
          </div>
        </div>

        {/* Grade breakdown */}
        {semester.courses.length > 0 && (
          <div className="flex gap-1 mb-4 flex-wrap">
            {Object.entries(
              semester.courses.reduce((acc, c) => {
                acc[c.grade] = (acc[c.grade] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            ).map(([grade, count]) => (
              <span key={grade} className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground" style={{ fontSize: "11px" }}>
                {grade}: {count}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/courses?semester=${semester.id}`)}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
            style={{ fontSize: "13px" }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Courses
            <ChevronRight className="w-3.5 h-3.5 ml-auto" />
          </button>
          <button
            onClick={() => updateSemester(semester.id, { archived: !semester.archived })}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title={semester.archived ? "Restore" : "Archive"}
          >
            {semester.archived ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setDeleteId(semester.id)}
            className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-foreground">Semesters</h1>
          <p className="text-muted-foreground mt-0.5" style={{ fontSize: "14px" }}>
            {semesters.length} semester{semesters.length !== 1 ? "s" : ""} recorded
          </p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          style={{ fontSize: "13px" }}
        >
          <Plus className="w-4 h-4" />
          Add Semester
        </button>
      </div>

      {semesters.length === 0 ? (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-foreground mb-2">No semesters yet</h3>
          <p className="text-muted-foreground mb-6" style={{ fontSize: "14px" }}>
            Start by adding your first semester to track your academic progress.
          </p>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            style={{ fontSize: "14px" }}
          >
            <Plus className="w-4 h-4" />
            Add First Semester
          </button>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div className="mb-8">
              <h2 className="text-foreground mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Active Semesters ({active.length})
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {active.map((s) => <SemesterCard key={s.id} semester={s} />)}
              </div>
            </div>
          )}

          {archived.length > 0 && (
            <div>
              <h2 className="text-foreground mb-4 flex items-center gap-2">
                <Archive className="w-4 h-4 text-muted-foreground" />
                Archived ({archived.length})
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {archived.map((s) => <SemesterCard key={s.id} semester={s} />)}
              </div>
            </div>
          )}
        </>
      )}

      {showAdd && <AddSemesterModal onClose={() => setShowAdd(false)} />}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-sm p-6">
            <h3 className="text-foreground mb-2">Delete Semester?</h3>
            <p className="text-muted-foreground mb-6" style={{ fontSize: "14px" }}>
              This will permanently delete the semester and all its courses. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors" style={{ fontSize: "14px" }}>
                Cancel
              </button>
              <button
                onClick={() => { deleteSemester(deleteId); setDeleteId(null); }}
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
