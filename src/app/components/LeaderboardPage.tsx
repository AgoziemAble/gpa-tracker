import { useState } from "react";
import { Trophy, Medal, Crown, Users, Filter, TrendingUp } from "lucide-react";
import { useApp, getAcademicStanding } from "../context/AppContext";

type Filter = "university" | "faculty" | "department";

export function LeaderboardPage() {
  const { leaderboard, user, cgpa } = useApp();
  const [filter, setFilter] = useState<Filter>("university");
  const [levelFilter, setLevelFilter] = useState("all");

  const userAnonymousId = user?.anonymousId || "";

  // Filter leaderboard
  let filtered = [...leaderboard];
  if (filter === "faculty") {
    filtered = filtered.filter((e) => e.faculty === user?.faculty);
  } else if (filter === "department") {
    filtered = filtered.filter((e) => e.department === user?.department);
  }
  if (levelFilter !== "all") {
    filtered = filtered.filter((e) => e.level === levelFilter);
  }
  filtered = [...filtered].sort((a, b) => b.cgpa - a.cgpa);

  // User's rank
  const userRank = leaderboard.sort((a, b) => b.cgpa - a.cgpa).findIndex((e) => e.anonymousId === userAnonymousId) + 1;
  const userFacultyRank = leaderboard.filter((e) => e.faculty === user?.faculty).sort((a, b) => b.cgpa - a.cgpa)
    .findIndex((e) => e.anonymousId === userAnonymousId) + 1;
  const userDeptRank = leaderboard.filter((e) => e.department === user?.department).sort((a, b) => b.cgpa - a.cgpa)
    .findIndex((e) => e.anonymousId === userAnonymousId) + 1;

  const universityAvg = leaderboard.reduce((s, e) => s + e.cgpa, 0) / Math.max(1, leaderboard.length);

  const TOP_3_COLORS = ["text-yellow-500", "text-gray-400", "text-orange-500"];
  const TOP_3_BG = ["bg-yellow-50 border-yellow-200 dark:bg-yellow-950/30", "bg-gray-50 border-gray-200 dark:bg-gray-900/30", "bg-orange-50 border-orange-200 dark:bg-orange-950/30"];

  function RankBadge({ rank }: { rank: number }) {
    if (rank === 1) return <Crown className="w-4 h-4 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-4 h-4 text-gray-400" />;
    if (rank === 3) return <Medal className="w-4 h-4 text-orange-500" />;
    return <span className="text-muted-foreground font-medium" style={{ fontSize: "13px", fontFamily: "monospace" }}>#{rank}</span>;
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-foreground">Leaderboard</h1>
        <p className="text-muted-foreground mt-0.5" style={{ fontSize: "14px" }}>
          Anonymous academic ranking · {user?.university?.split(" ").slice(0, 3).join(" ")}
        </p>
      </div>

      {/* Your ranks */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "University Rank", rank: userRank, total: leaderboard.length, icon: Trophy, color: "text-yellow-500" },
          { label: "Faculty Rank", rank: userFacultyRank, total: leaderboard.filter((e) => e.faculty === user?.faculty).length, icon: Medal, color: "text-blue-500" },
          { label: "Dept. Rank", rank: userDeptRank, total: leaderboard.filter((e) => e.department === user?.department).length, icon: Medal, color: "text-primary" },
        ].map(({ label, rank, total, icon: Icon, color }) => (
          <div key={label} className="p-4 rounded-xl bg-card border border-border text-center">
            <Icon className={`w-5 h-5 ${color} mx-auto mb-2`} />
            <p className="text-foreground font-bold" style={{ fontSize: "1.5rem", fontFamily: "monospace" }}>
              {rank > 0 ? `#${rank}` : "—"}
            </p>
            <p className="text-muted-foreground" style={{ fontSize: "12px" }}>{label}</p>
            {rank > 0 && total > 0 && (
              <p className="text-muted-foreground" style={{ fontSize: "11px" }}>of {total}</p>
            )}
          </div>
        ))}
      </div>

      {/* University stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Highest CGPA", value: Math.max(...leaderboard.map((e) => e.cgpa)).toFixed(2) },
          { label: "Average CGPA", value: universityAvg.toFixed(2) },
          { label: "Participants", value: String(leaderboard.length) },
          { label: "Your CGPA", value: cgpa.toFixed(2) },
        ].map(({ label, value }) => (
          <div key={label} className="p-4 rounded-xl bg-muted/50 border border-border">
            <p className="text-muted-foreground mb-1" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
            <p className="text-foreground font-bold" style={{ fontSize: "1.25rem", fontFamily: "monospace" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex rounded-lg border border-border overflow-hidden bg-card">
          {(["university", "faculty", "department"] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 transition-colors capitalize ${
                filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
              style={{ fontSize: "13px" }}
            >
              {f}
            </button>
          ))}
        </div>
        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-border bg-card text-foreground focus:outline-none focus:ring-1 focus:ring-ring/30"
          style={{ fontSize: "13px" }}
        >
          <option value="all">All Levels</option>
          {["100", "200", "300", "400", "500"].map((l) => (
            <option key={l} value={l}>{l} Level</option>
          ))}
        </select>
      </div>

      {/* Privacy notice */}
      <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-muted/50 border border-border mb-5">
        <Users className="w-4 h-4 text-muted-foreground flex-shrink-0" />
        <p className="text-muted-foreground" style={{ fontSize: "12px" }}>
          All entries are anonymous. No personal information is displayed. Your anonymous ID is{" "}
          <span className="text-foreground font-semibold">{userAnonymousId}</span>.
        </p>
      </div>

      {/* Top 3 */}
      {filtered.slice(0, 3).length === 3 && (
        <div className="grid sm:grid-cols-3 gap-3 mb-5">
          {filtered.slice(0, 3).map((entry, i) => {
            const isUser = entry.anonymousId === userAnonymousId;
            const standing = getAcademicStanding(entry.cgpa);
            return (
              <div key={entry.anonymousId} className={`p-5 rounded-xl border ${TOP_3_BG[i]} ${isUser ? "ring-2 ring-primary" : ""}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={TOP_3_COLORS[i]}>
                    {i === 0 ? <Crown className="w-6 h-6" /> : <Medal className="w-5 h-5" />}
                  </span>
                  {isUser && (
                    <span className="px-2 py-0.5 rounded-full bg-primary text-primary-foreground" style={{ fontSize: "10px" }}>You</span>
                  )}
                </div>
                <p className="text-foreground font-bold" style={{ fontSize: "1.5rem", fontFamily: "monospace" }}>
                  {entry.cgpa.toFixed(2)}
                </p>
                <p className="text-muted-foreground" style={{ fontSize: "12px" }}>{standing.label}</p>
                <div className="mt-2 pt-2 border-t border-black/10 dark:border-white/10">
                  <p className="text-foreground font-semibold" style={{ fontSize: "13px", fontFamily: "monospace" }}>
                    Student {entry.anonymousId}
                  </p>
                  <p className="text-muted-foreground" style={{ fontSize: "11px" }}>
                    {entry.faculty.replace("Faculty of ", "")} · {entry.level}L
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full list */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 gap-3 px-5 py-3 border-b border-border bg-muted/30">
          <div className="col-span-1 text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Rank</div>
          <div className="col-span-3 text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Student ID</div>
          <div className="col-span-2 text-center text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>CGPA</div>
          <div className="col-span-3 text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Faculty</div>
          <div className="col-span-2 text-center text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Level</div>
          <div className="col-span-1 text-center text-muted-foreground" style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em" }}>Class</div>
        </div>

        {filtered.map((entry, i) => {
          const isUser = entry.anonymousId === userAnonymousId;
          const standing = getAcademicStanding(entry.cgpa);
          const rank = i + 1;
          return (
            <div
              key={entry.anonymousId}
              className={`grid grid-cols-12 gap-3 items-center px-5 py-3.5 border-b border-border last:border-0 transition-colors ${
                isUser ? "bg-primary/5 border-l-2 border-l-primary" : "hover:bg-muted/20"
              }`}
            >
              <div className="col-span-1 flex items-center">
                <RankBadge rank={rank} />
              </div>
              <div className="col-span-3 flex items-center gap-2">
                <span className="text-foreground font-medium" style={{ fontSize: "13px", fontFamily: "monospace" }}>
                  {entry.anonymousId}
                </span>
                {isUser && (
                  <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary" style={{ fontSize: "10px", fontWeight: 600 }}>YOU</span>
                )}
              </div>
              <div className="col-span-2 text-center">
                <span className="text-foreground font-bold" style={{ fontSize: "14px", fontFamily: "monospace" }}>
                  {entry.cgpa.toFixed(2)}
                </span>
              </div>
              <div className="col-span-3">
                <span className="text-muted-foreground truncate block" style={{ fontSize: "12px" }}>
                  {entry.faculty.replace("Faculty of ", "")}
                </span>
              </div>
              <div className="col-span-2 text-center">
                <span className="text-muted-foreground" style={{ fontSize: "12px" }}>{entry.level}L</span>
              </div>
              <div className="col-span-1 text-center">
                <span className={`${standing.color}`} style={{ fontSize: "11px" }}>
                  {standing.label === "First Class" ? "1st" : standing.label === "Second Class Upper" ? "2nd+" : standing.label === "Second Class Lower" ? "2nd" : "3rd"}
                </span>
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="py-12 text-center">
            <Trophy className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground" style={{ fontSize: "13px" }}>No entries match this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}
