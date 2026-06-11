import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { GraduationCap, User, Mail, Lock, Hash, Eye, EyeOff, AlertCircle, ChevronRight, ChevronLeft, Plus, Check } from "lucide-react";
import { useApp, UNIVERSITIES, FACULTIES, DEPARTMENTS, Level } from "../context/AppContext";

const LEVELS: Level[] = ["100", "200", "300", "400", "500"];

export function RegisterPage() {
  const { register, loginWithGoogle } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [customUniversity, setCustomUniversity] = useState(false);
  const [customFaculty, setCustomFaculty] = useState(false);
  const [customDepartment, setCustomDepartment] = useState(false);

  const [form, setForm] = useState({
    displayName: "", email: "", password: "", confirmPassword: "",
    university: "", faculty: "", department: "", level: "100" as Level,
    matricNumber: "",
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (field === "university") setForm((f) => ({ ...f, university: value, faculty: "", department: "" }));
    if (field === "faculty") setForm((f) => ({ ...f, faculty: value, department: "" }));
  }

  const faculties = FACULTIES[form.university] || FACULTIES.default;
  const departments = DEPARTMENTS[form.faculty] || DEPARTMENTS.default;

  function validateStep1() {
    if (!form.displayName.trim()) return "Full name is required.";
    if (!form.email.trim()) return "Email is required.";
    if (!form.password) return "Password is required.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    if (form.password !== form.confirmPassword) return "Passwords do not match.";
    return "";
  }

  function validateStep2() {
    if (!form.university) return "Please select or enter a university.";
    if (!form.faculty) return "Please select or enter a faculty.";
    if (!form.department) return "Please select or enter a department.";
    return "";
  }

  function nextStep() {
    const err = step === 1 ? validateStep1() : validateStep2();
    if (err) return setError(err);
    setError("");
    setStep((s) => s + 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register({ ...form });
      navigate("/dashboard");
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      navigate("/dashboard");
    } catch {
      setError("Google sign-in failed.");
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-foreground">GPA Tracker</span>
        </div>

        <div className="mb-6">
          <h1 className="text-foreground mb-1" style={{ fontSize: "1.5rem" }}>Create your account</h1>
          <p className="text-muted-foreground" style={{ fontSize: "14px" }}>Start tracking your academic progress</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors ${
                s < step ? "bg-primary border-primary" : s === step ? "border-primary bg-background" : "border-border bg-background"
              }`} style={{ fontSize: "11px", fontWeight: 600 }}>
                {s < step ? (
                  <span className="text-primary-foreground">✓</span>
                ) : (
                  <span className={s === step ? "text-primary" : "text-muted-foreground"}>{s}</span>
                )}
              </div>
              <span className={`hidden sm:block flex-1 text-xs ${s <= step ? "text-foreground" : "text-muted-foreground"}`}>
                {s === 1 ? "Account" : s === 2 ? "University" : "Confirm"}
              </span>
              {s < 3 && <div className={`flex-1 h-0.5 ${s < step ? "bg-primary" : "bg-border"}`} />}
            </div>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 mb-5">
            <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
            <span className="text-destructive" style={{ fontSize: "13px" }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Step 1: Account Info */}
          {step === 1 && (
            <>
              <div>
                <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={form.displayName}
                    onChange={(e) => set("displayName", e.target.value)}
                    placeholder="Chidi Okonkwo"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                </div>
              </div>

              <div>
                <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="student@university.edu.ng"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                </div>
              </div>

              <div>
                <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => set("password", e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => set("confirmPassword", e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                </div>
              </div>

              <button type="button" onClick={nextStep}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                style={{ fontSize: "14px" }}>
                Continue <ChevronRight className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 my-2">
                <div className="flex-1 h-px bg-border" />
                <span className="text-muted-foreground" style={{ fontSize: "12px" }}>or</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              <button type="button" onClick={handleGoogle} disabled={googleLoading}
                className="w-full flex items-center justify-center gap-3 py-2.5 rounded-lg border border-border bg-card text-foreground hover:bg-muted transition-colors disabled:opacity-60"
                style={{ fontSize: "14px" }}>
                <svg viewBox="0 0 24 24" className="w-4 h-4">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                {googleLoading ? "Signing up…" : "Continue with Google"}
              </button>
            </>
          )}

          {/* Step 2: University */}
          {step === 2 && (
            <>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-foreground block" style={{ fontSize: "13px" }}>University</label>
                  <button type="button" onClick={() => {
                    setCustomUniversity(!customUniversity);
                    if (!customUniversity) set("university", "");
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
                    onChange={(e) => set("university", e.target.value)}
                    placeholder="Enter your university name…"
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                ) : (
                  <select
                    value={form.university}
                    onChange={(e) => { set("university", e.target.value); }}
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  >
                    <option value="">Select university…</option>
                    {UNIVERSITIES.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-foreground block" style={{ fontSize: "13px" }}>Faculty</label>
                  <button type="button" onClick={() => {
                    setCustomFaculty(!customFaculty);
                    if (!customFaculty) set("faculty", "");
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
                    onChange={(e) => set("faculty", e.target.value)}
                    placeholder="Enter your faculty name…"
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                ) : (
                  <select
                    value={form.faculty}
                    onChange={(e) => { set("faculty", e.target.value); }}
                    disabled={!form.university}
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors disabled:opacity-50"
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
                    if (!customDepartment) set("department", "");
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
                    onChange={(e) => set("department", e.target.value)}
                    placeholder="Enter your department name…"
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                ) : (
                  <select
                    value={form.department}
                    onChange={(e) => set("department", e.target.value)}
                    disabled={!form.faculty}
                    className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors disabled:opacity-50"
                    style={{ fontSize: "14px" }}
                  >
                    <option value="">Select department…</option>
                    {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                )}
              </div>

              <div>
                <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>Current Level</label>
                <select
                  value={form.level}
                  onChange={(e) => set("level", e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-input-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                  style={{ fontSize: "14px" }}
                >
                  {LEVELS.map((l) => <option key={l} value={l}>{l} Level</option>)}
                </select>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => { setError(""); setStep(1); }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
                  style={{ fontSize: "14px" }}>
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button type="button" onClick={nextStep}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                  style={{ fontSize: "14px" }}>
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <>
              <div className="p-4 rounded-xl bg-muted/50 border border-border space-y-3">
                <h3 className="text-foreground" style={{ fontSize: "14px" }}>Review your information</h3>
                {[
                  { label: "Name", value: form.displayName },
                  { label: "Email", value: form.email },
                  { label: "University", value: form.university },
                  { label: "Faculty", value: form.faculty },
                  { label: "Department", value: form.department },
                  { label: "Level", value: `${form.level} Level` },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground flex-shrink-0" style={{ fontSize: "13px" }}>{label}</span>
                    <span className="text-foreground text-right" style={{ fontSize: "13px" }}>{value}</span>
                  </div>
                ))}
              </div>

              <div>
                <label className="text-foreground mb-1.5 block" style={{ fontSize: "13px" }}>
                  Matric Number <span className="text-muted-foreground">(optional)</span>
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={form.matricNumber}
                    onChange={(e) => set("matricNumber", e.target.value)}
                    placeholder="e.g. 190401023"
                    className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-input-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 focus:border-ring transition-colors"
                    style={{ fontSize: "14px" }}
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => { setError(""); setStep(2); }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
                  style={{ fontSize: "14px" }}>
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
                  style={{ fontSize: "14px" }}>
                  {loading ? "Creating…" : "Create Account"}
                </button>
              </div>
            </>
          )}
        </form>

        <p className="text-center text-muted-foreground mt-6" style={{ fontSize: "13px" }}>
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
