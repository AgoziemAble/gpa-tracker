import { useNavigate } from "react-router";
import { GraduationCap, TrendingUp, Users, Shield, Award, BarChart3, ChevronRight, Star } from "lucide-react";

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 inset-x-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground tracking-tight">GPA Tracker</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/login")}
              className="px-4 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
              style={{ fontSize: "14px" }}
            >
              Sign In
            </button>
            <button
              onClick={() => navigate("/register")}
              className="px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              style={{ fontSize: "14px" }}
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground border border-border mb-8" style={{ fontSize: "13px" }}>
            <Star className="w-3.5 h-3.5 text-accent" />
            <span>Built for Nigerian University Students</span>
          </div>

          <h1 className="text-foreground mb-6" style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", lineHeight: 1.1, letterSpacing: "-0.03em", fontWeight: 700 }}>
            Track Your Academic<br />
            <span style={{ color: "var(--accent)" }}>Journey</span> with Precision
          </h1>

          <p className="text-muted-foreground max-w-2xl mx-auto mb-10" style={{ fontSize: "clamp(1rem, 2vw, 1.125rem)", lineHeight: 1.7 }}>
            Calculate GPA and CGPA automatically, visualize your progress, set academic goals,
            and compete anonymously on the university leaderboard — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/register")}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              style={{ fontSize: "15px" }}
            >
              Create Free Account
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate("/login")}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
              style={{ fontSize: "15px" }}
            >
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <div className="border-y border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: "Universities", value: "50+" },
            { label: "Active Students", value: "12,400+" },
            { label: "GPAs Calculated", value: "480K+" },
            { label: "Avg Improvement", value: "+0.31" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-foreground font-bold" style={{ fontSize: "clamp(1.5rem, 3vw, 2rem)" }}>
                {stat.value}
              </div>
              <div className="text-muted-foreground mt-1" style={{ fontSize: "13px" }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-foreground mb-3">Everything you need to excel</h2>
            <p className="text-muted-foreground max-w-xl mx-auto" style={{ fontSize: "15px" }}>
              A complete academic management system designed around the Nigerian university grading system.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: TrendingUp,
                title: "Automatic GPA & CGPA",
                desc: "Instant calculation using the Nigerian 5-point grading scale. Add courses, get results immediately.",
              },
              {
                icon: BarChart3,
                title: "Visual Analytics",
                desc: "GPA trend charts, semester comparisons, best/worst semester analysis, and CGPA predictions.",
              },
              {
                icon: Award,
                title: "Goal Tracking",
                desc: "Set target CGPA and GPA goals. See your progress and required grades for remaining semesters.",
              },
              {
                icon: Users,
                title: "Anonymous Leaderboard",
                desc: "Compare performance with peers in your university and faculty. Your identity stays private.",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                desc: "Firebase authentication with Google Sign-In. Your academic data is protected and private.",
              },
              {
                icon: GraduationCap,
                title: "PWA — Install on Mobile",
                desc: "Install on your phone for offline access. Works like a native app without the app store.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors group">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-foreground mb-2" style={{ fontSize: "15px" }}>{title}</h3>
                <p className="text-muted-foreground" style={{ fontSize: "13px", lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Grading system */}
      <section className="py-16 px-4 sm:px-6 bg-card border-y border-border">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-foreground mb-2">Nigerian 5-Point Grading Scale</h2>
            <p className="text-muted-foreground" style={{ fontSize: "14px" }}>Fully supports the standard Nigerian university grading system</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {[
              { grade: "A", points: 5, range: "70–100%", color: "bg-green-100 text-green-800 border-green-200" },
              { grade: "B", points: 4, range: "60–69%", color: "bg-blue-100 text-blue-800 border-blue-200" },
              { grade: "C", points: 3, range: "50–59%", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
              { grade: "D", points: 2, range: "45–49%", color: "bg-orange-100 text-orange-800 border-orange-200" },
              { grade: "E", points: 1, range: "40–44%", color: "bg-red-100 text-red-800 border-red-200" },
              { grade: "F", points: 0, range: "0–39%", color: "bg-gray-100 text-gray-700 border-gray-200" },
            ].map(({ grade, points, range, color }) => (
              <div key={grade} className={`flex flex-col items-center p-4 rounded-xl border ${color}`}>
                <span className="text-2xl font-bold">{grade}</span>
                <span className="font-semibold mt-1">{points} pts</span>
                <span className="text-xs mt-1 opacity-70">{range}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-foreground mb-4">Start tracking your academic progress today</h2>
          <p className="text-muted-foreground mb-8" style={{ fontSize: "15px" }}>
            Free forever. No credit card required. Join thousands of Nigerian students.
          </p>
          <button
            onClick={() => navigate("/register")}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            style={{ fontSize: "15px" }}
          >
            Create Your Account
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground" style={{ fontSize: "13px" }}>© 2024 GPA Tracker. Built for Nigerian students.</span>
          </div>
          <div className="flex gap-6">
            {["Privacy", "Terms", "Support"].map((link) => (
              <a key={link} href="#" className="text-muted-foreground hover:text-foreground transition-colors" style={{ fontSize: "13px" }}>{link}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
