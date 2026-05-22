import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {advisorStudents} from "../../data/advisorMockData";
import PageHeader from "../../components/shared/PageHeader";
import RiskBadge from "../../components/shared/RiskBadge";
import {Search, ChevronRight, TrendingDown, TrendingUp} from "lucide-react";

export default function StudentList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = advisorStudents.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || s.risk === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="My Students"
        subtitle={`${advisorStudents.length} students under your advisory`}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
          />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg-card border border-bg-border rounded-lg pl-9 pr-4 py-2.5 text-text-primary text-sm font-body placeholder:text-text-muted focus:outline-none focus:border-accent-blue transition-colors"
          />
        </div>
        <div className="flex gap-2">
          {["all", "high", "medium", "low"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2.5 rounded-lg text-xs font-mono transition-all ${
                filter === f
                  ? "bg-accent-blue text-white"
                  : "bg-bg-card border border-bg-border text-text-secondary hover:text-text-primary"
              }`}>
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-bg-border bg-bg-elevated">
              <th className="text-left stat-label px-5 py-4">Student</th>
              <th className="text-left stat-label px-4 py-4">Level</th>
              <th className="text-left stat-label px-4 py-4">Current CGPA</th>
              <th className="text-left stat-label px-4 py-4">Predicted</th>
              <th className="text-left stat-label px-4 py-4">Risk</th>
              <th className="text-left stat-label px-4 py-4">Last Active</th>
              <th className="text-left stat-label px-4 py-4">Alerts</th>
              <th className="px-4 py-4"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((student, i) => {
              const delta = student.predictedCGPA - student.currentCGPA;
              const isUp = delta >= 0;
              return (
                <tr
                  key={student.id}
                  onClick={() => navigate(`/advisor/students/${student.id}`)}
                  className={`border-b border-bg-border/50 hover:bg-bg-elevated cursor-pointer transition-colors ${
                    i % 2 === 0 ? "" : "bg-bg-elevated/30"
                  }`}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-display font-bold shrink-0 ${
                          student.riskLevel === "HIGH"
                            ? "bg-risk-high/20 text-risk-high"
                            : student.riskLevel === "MEDIUM"
                              ? "bg-risk-medium/20 text-risk-medium"
                              : "bg-risk-low/20 text-risk-low"
                        }`}>
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div>
                        <p className="text-text-primary text-sm font-body font-medium">
                          {student.name}
                        </p>
                        <p className="text-text-muted text-xs font-mono">
                          {student.id}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-text-secondary text-sm font-mono">
                    {student.level}
                  </td>
                  <td className="px-4 py-4 text-text-primary text-sm font-mono font-bold">
                    {student.currentCGPA.toFixed(2)}
                  </td>
                  <td className="px-4 py-4">
                    <div
                      className={`flex items-center gap-1 text-sm font-mono ${isUp ? "text-risk-low" : "text-risk-high"}`}>
                      {isUp ? (
                        <TrendingUp size={12} />
                      ) : (
                        <TrendingDown size={12} />
                      )}
                      {student.predictedCGPA.toFixed(2)}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <RiskBadge level={student.riskLevel} />
                  </td>
                  <td className="px-4 py-4 text-text-secondary text-xs font-mono">
                    {student.lastActive}
                  </td>
                  <td className="px-4 py-4">
                    {student.openAlerts > 0 ? (
                      <span className="bg-risk-high/10 text-risk-high border border-risk-high/20 text-xs font-mono px-2 py-0.5 rounded-full">
                        {student.openAlerts}
                      </span>
                    ) : (
                      <span className="text-text-muted text-xs font-mono">
                        —
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <ChevronRight size={14} className="text-text-muted" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-text-secondary font-body text-sm">
              No students match your search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
