// src/pages/advisor/StudentDetail.jsx
// Full rebuild — integrates 6 feature tabs + functional intervention modals
//
// Tab files expected at:
//   src/pages/advisor/tabs/CoursePerformance.jsx
//   src/pages/advisor/tabs/AttendanceMonitoring.jsx
//   src/pages/advisor/tabs/AdvisorNotes.jsx
//   src/pages/advisor/tabs/DegreeProgress.jsx
//   src/pages/advisor/tabs/WorkloadManagement.jsx
//   src/pages/advisor/tabs/AcademicReports.jsx

import {useState} from "react";
import {useParams, useNavigate} from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  TrendingUp,
  X,
  Send,
} from "lucide-react";

import {
  advisorStudents,
  advisorAlerts,
  coursePredictions,
  predictionExplanations,
  studentMeetings,
  studentAlerts as studentAlertsData,
} from "../../data/advisorMockData";

import PageHeader from "../../components/shared/PageHeader";
import RiskBadge from "../../components/shared/RiskBadge";
import AlertItem from "../../components/shared/AlertItem";
import ExplanationPanel from "../../components/student/ExplanationPanel";
import CourseRiskBars from "../../components/student/CourseRiskBars";

import CoursePerformance from "./tabs/CoursePerformance";
import AttendanceMonitoring from "./tabs/AttendanceMonitoring";
import AdvisorNotes from "./tabs/AdvisorNotes";
import DegreeProgress from "./tabs/DegreeProgress";
import WorkloadManagement from "./tabs/WorkloadManagement";
import AcademicReports from "./tabs/AcademicReports";

// ── Tabs config ───────────────────────────────────────────────
const TABS = [
  {id: "performance", label: "Course Performance"},
  {id: "attendance", label: "Attendance"},
  {id: "notes", label: "Advisor Notes"},
  {id: "degree", label: "Degree Progress"},
  {id: "workload", label: "Workload"},
  {id: "reports", label: "Reports"},
];

// ── Shared modal shell ────────────────────────────────────────
function Modal({title, onClose, children}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      {/* Panel */}
      <div className="relative z-10 w-full max-w-md bg-bg-surface border border-bg-border rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-bg-border">
          <h3 className="font-display font-semibold text-text-primary">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary transition-colors p-1 rounded">
            <X size={16} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ── Modal: Schedule Meeting ───────────────────────────────────
function ScheduleMeetingModal({student, onClose}) {
  const history = studentMeetings?.[student.id] ?? [];
  const [meetings, setMeetings] = useState(history);
  const [form, setForm] = useState({
    date: "",
    time: "10:00",
    mode: "In-person",
    notes: "",
  });
  const [saved, setSaved] = useState(false);

  const set = (k, v) => {
    setForm((p) => ({...p, [k]: v}));
    setSaved(false);
  };

  const handleSchedule = () => {
    if (!form.date) return;
    setMeetings((p) => [
      {
        id: `MTG-${Date.now()}`,
        date: form.date,
        time: form.time,
        mode: form.mode,
        summary: form.notes || "Meeting scheduled via advisor portal.",
        status: "upcoming",
      },
      ...p,
    ]);
    setSaved(true);
    setForm({date: "", time: "10:00", mode: "In-person", notes: ""});
  };

  return (
    <Modal title="Schedule Meeting" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-text-secondary block mb-1">
              Date
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              className="w-full bg-bg-card border border-bg-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            />
          </div>
          <div>
            <label className="text-xs text-text-secondary block mb-1">
              Time
            </label>
            <input
              type="time"
              value={form.time}
              onChange={(e) => set("time", e.target.value)}
              className="w-full bg-bg-card border border-bg-border rounded-lg px-3 py-2 text-text-primary text-sm focus:outline-none focus:border-accent-blue"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-text-secondary block mb-1">Mode</label>
          <div className="flex gap-2">
            {["In-person", "Virtual"].map((m) => (
              <button
                key={m}
                onClick={() => set("mode", m)}
                className={`flex-1 py-2 rounded-lg text-sm border transition-colors ${
                  form.mode === m
                    ? "border-accent-blue text-accent-blue bg-accent-blue/10"
                    : "border-bg-border text-text-secondary hover:border-text-secondary/40"
                }`}>
                {m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-text-secondary block mb-1">
            Notes (optional)
          </label>
          <textarea
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            rows={2}
            placeholder="Agenda or reason for meeting…"
            className="w-full bg-bg-card border border-bg-border rounded-lg px-3 py-2 text-text-primary text-sm placeholder-text-secondary/40 resize-none focus:outline-none focus:border-accent-blue"
          />
        </div>

        {saved && (
          <p className="text-risk-low text-xs flex items-center gap-1.5">
            ✓ Meeting scheduled successfully
          </p>
        )}

        <button
          onClick={handleSchedule}
          disabled={!form.date}
          className="w-full py-2.5 bg-accent-blue hover:bg-accent-blue/80 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
          <Calendar size={14} /> Schedule Meeting
        </button>

        {/* Meeting history */}
        {meetings.length > 0 && (
          <div className="pt-3 border-t border-bg-border">
            <p className="text-xs text-text-secondary font-mono uppercase mb-2 tracking-wider">
              Meeting History
            </p>
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {meetings.map((m) => (
                <div
                  key={m.id}
                  className="flex items-start justify-between bg-bg-card rounded-lg px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-text-primary text-xs font-medium">
                      {m.date} at {m.time}
                    </p>
                    <p className="text-text-secondary text-xs mt-0.5 truncate">
                      {m.summary}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0 ml-3">
                    <span className="text-[10px] text-text-secondary">
                      {m.mode}
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        m.status === "completed"
                          ? "text-risk-low"
                          : "text-accent-blue"
                      }`}>
                      {m.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

// ── Modal: Send Message ───────────────────────────────────────
function SendMessageModal({student, onClose}) {
  const [subject, setSubject] = useState("");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    if (!msg.trim()) return;
    setSent(true);
    setTimeout(onClose, 1800);
  };

  return (
    <Modal title="Send Message" onClose={onClose}>
      <div className="space-y-3">
        {/* Recipient */}
        <div className="flex items-center gap-2 bg-bg-card border border-bg-border rounded-lg px-3 py-2 text-sm">
          <span className="text-text-secondary text-xs">To:</span>
          <span className="text-text-primary font-medium">{student.name}</span>
          <span className="text-text-secondary text-xs">·</span>
          <span className="text-text-secondary text-xs truncate">
            {student.email}
          </span>
        </div>

        <div>
          <label className="text-xs text-text-secondary block mb-1">
            Subject
          </label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Academic check-in — action required"
            className="w-full bg-bg-card border border-bg-border rounded-lg px-3 py-2 text-text-primary text-sm placeholder-text-secondary/40 focus:outline-none focus:border-accent-cyan"
          />
        </div>

        <div>
          <label className="text-xs text-text-secondary block mb-1">
            Message
          </label>
          <textarea
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            rows={5}
            placeholder="Write your message to the student…"
            className="w-full bg-bg-card border border-bg-border rounded-lg px-3 py-2 text-text-primary text-sm placeholder-text-secondary/40 resize-none focus:outline-none focus:border-accent-cyan"
          />
          <p className="text-text-secondary text-xs mt-1 text-right">
            {msg.length} chars
          </p>
        </div>

        {sent ? (
          <p className="text-risk-low text-sm text-center py-2 flex items-center justify-center gap-2">
            <CheckCircle size={14} /> Message sent successfully
          </p>
        ) : (
          <button
            onClick={handleSend}
            disabled={!msg.trim()}
            className="w-full py-2.5 bg-accent-cyan/20 hover:bg-accent-cyan/30 border border-accent-cyan/40 disabled:opacity-40 disabled:cursor-not-allowed text-accent-cyan text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
            <Send size={14} /> Send Message
          </button>
        )}
      </div>
    </Modal>
  );
}

// ── Modal: Flag for Review ────────────────────────────────────
function FlagReviewModal({student, isFlagged, onClose}) {
  const [reason, setReason] = useState("");
  const [flagged, setFlagged] = useState(isFlagged);
  const [done, setDone] = useState(false);

  const REASONS = [
    "Academic performance",
    "Attendance issues",
    "Behavioural concern",
    "Personal circumstances",
    "Other",
  ];

  const handleSubmit = () => {
    setFlagged(true);
    setDone(true);
    setTimeout(onClose, 1800);
  };

  const handleUnflag = () => {
    setFlagged(false);
    setDone(true);
    setTimeout(onClose, 1800);
  };

  return (
    <Modal title="Flag for Review" onClose={onClose}>
      <div className="space-y-4">
        {flagged ? (
          <div className="bg-risk-medium/10 border border-risk-medium/30 rounded-lg px-4 py-3 text-sm text-risk-medium flex items-center gap-2">
            <AlertTriangle size={14} />
            <span>This student is currently flagged for review.</span>
          </div>
        ) : (
          <div className="bg-bg-card border border-bg-border rounded-lg px-4 py-3 text-xs text-text-secondary">
            Flagging alerts the department and marks this student for priority
            follow-up.
          </div>
        )}

        {!flagged && (
          <>
            <div>
              <label className="text-xs text-text-secondary block mb-2">
                Reason for flagging
              </label>
              <div className="space-y-2">
                {REASONS.map((r) => (
                  <button
                    key={r}
                    onClick={() => setReason(r)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-colors ${
                      reason === r
                        ? "border-risk-medium text-risk-medium bg-risk-medium/10"
                        : "border-bg-border text-text-secondary hover:border-text-secondary/40"
                    }`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {done ? (
              <p className="text-risk-medium text-sm text-center flex items-center justify-center gap-2">
                <AlertTriangle size={14} /> Student flagged for review
              </p>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!reason}
                className="w-full py-2.5 bg-risk-medium/20 hover:bg-risk-medium/30 border border-risk-medium/40 disabled:opacity-40 disabled:cursor-not-allowed text-risk-medium text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
                <AlertTriangle size={14} /> Confirm Flag
              </button>
            )}
          </>
        )}

        {flagged && !done && (
          <button
            onClick={handleUnflag}
            className="w-full py-2.5 border border-bg-border text-text-secondary hover:text-text-primary hover:border-text-secondary/40 text-sm rounded-lg transition-colors">
            Remove Flag
          </button>
        )}

        {done && flagged === false && (
          <p className="text-risk-low text-sm text-center flex items-center justify-center gap-2">
            <CheckCircle size={14} /> Flag removed
          </p>
        )}
      </div>
    </Modal>
  );
}

// ── Modal: Mark Resolved ──────────────────────────────────────
function MarkResolvedModal({student, studentId, onClose}) {
  const alerts =
    studentAlertsData?.[studentId] ??
    advisorAlerts?.filter((a) => a.studentId === studentId) ??
    [];
  const [statuses, setStatuses] = useState(() =>
    Object.fromEntries(alerts.map((a) => [a.id, a.resolved ?? false])),
  );
  const [saved, setSaved] = useState(false);

  const toggle = (id) => {
    setStatuses((p) => ({...p, [id]: !p[id]}));
    setSaved(false);
  };

  const resolveAll = () => {
    setStatuses(Object.fromEntries(alerts.map((a) => [a.id, true])));
    setSaved(false);
  };

  const unresolvedCount = Object.values(statuses).filter((v) => !v).length;

  return (
    <Modal title="Mark Alerts Resolved" onClose={onClose}>
      <div className="space-y-3">
        {alerts.length === 0 ? (
          <p className="text-text-secondary text-sm text-center py-4">
            No alerts for this student.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between mb-1">
              <p className="text-text-secondary text-xs">
                {unresolvedCount} unresolved alert
                {unresolvedCount !== 1 ? "s" : ""}
              </p>
              {unresolvedCount > 0 && (
                <button
                  onClick={resolveAll}
                  className="text-xs text-risk-low hover:underline">
                  Resolve all
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {alerts.map((a) => {
                const resolved = statuses[a.id];
                return (
                  <div
                    key={a.id}
                    className={`flex items-start gap-3 px-3 py-3 rounded-lg border transition-colors cursor-pointer ${
                      resolved
                        ? "border-risk-low/30 bg-risk-low/5 opacity-60"
                        : a.type === "danger"
                          ? "border-risk-high/30 bg-risk-high/5"
                          : "border-risk-medium/30 bg-risk-medium/5"
                    }`}
                    onClick={() => toggle(a.id)}>
                    <div
                      className={`mt-0.5 shrink-0 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                        resolved
                          ? "bg-risk-low border-risk-low"
                          : "border-bg-border bg-bg-card"
                      }`}>
                      {resolved && (
                        <CheckCircle size={10} className="text-white" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm ${resolved ? "line-through text-text-secondary" : "text-text-primary"}`}>
                        {a.message}
                      </p>
                      <p className="text-text-secondary text-xs mt-0.5">
                        {a.date}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {saved && (
              <p className="text-risk-low text-xs flex items-center gap-1.5">
                ✓ Alert statuses saved
              </p>
            )}

            <button
              onClick={() => setSaved(true)}
              className="w-full py-2.5 bg-risk-low/20 hover:bg-risk-low/30 border border-risk-low/40 text-risk-low text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2">
              <CheckCircle size={14} /> Save Changes
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}

// ── Main component ────────────────────────────────────────────
export default function StudentDetail() {
  const {id} = useParams();
  const navigate = useNavigate();
  const student = advisorStudents.find((s) => s.id === id);

  // Tab state
  const [activeTab, setActiveTab] = useState("performance");

  // Modal state
  const [modal, setModal] = useState(null); // 'meeting' | 'message' | 'flag' | 'resolve'

  if (!student)
    return (
      <div className="text-center py-20">
        <p className="text-text-secondary font-body">Student not found.</p>
        <button
          onClick={() => navigate("/advisor/students")}
          className="btn-primary mt-4">
          Go Back
        </button>
      </div>
    );

  const delta = student.predictedCGPA - student.currentCGPA;
  const isUp = delta >= 0;

  const studentAlerts =
    studentAlertsData?.[id] ??
    advisorAlerts?.filter((a) => a.studentId === id) ??
    [];

  const interventions = [
    {
      label: "Schedule Meeting",
      icon: Calendar,
      color: "text-accent-blue bg-accent-blue/10",
      onClick: () => setModal("meeting"),
    },
    {
      label: "Send Message",
      icon: MessageSquare,
      color: "text-accent-cyan bg-accent-cyan/10",
      onClick: () => setModal("message"),
    },
    {
      label: "Flag for Review",
      icon: AlertTriangle,
      color: "text-risk-medium bg-risk-medium/10",
      onClick: () => setModal("flag"),
    },
    {
      label: "Mark Resolved",
      icon: CheckCircle,
      color: "text-risk-low bg-risk-low/10",
      onClick: () => setModal("resolve"),
    },
  ];

  return (
    <>
      <div className="flex flex-col gap-8">
        {/* Back + Header */}
        <div>
          <button
            onClick={() => navigate("/advisor/students")}
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary text-sm font-mono mb-4 transition-colors">
            <ArrowLeft size={14} /> Back to Students
          </button>
          <PageHeader
            title={student.name}
            subtitle={`${student.id} · ${student.programme} · ${student.level}`}
            action={<RiskBadge level={student.riskLevel} />}
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card p-5">
            <p className="stat-label mb-2">Current CGPA</p>
            <p className="stat-value text-3xl">
              {student.currentCGPA.toFixed(2)}
            </p>
          </div>
          <div className="card p-5">
            <p className="stat-label mb-2">Predicted CGPA</p>
            <div
              className={`flex items-center gap-2 ${isUp ? "text-risk-low" : "text-risk-high"}`}>
              {isUp ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <p className="font-display font-bold text-3xl">
                {student.predictedCGPA.toFixed(2)}
              </p>
            </div>
            <p
              className={`text-xs font-mono mt-1 ${isUp ? "text-risk-low" : "text-risk-high"}`}>
              {isUp ? "+" : ""}
              {delta.toFixed(2)} projected
            </p>
          </div>
          <div className="card p-5">
            <p className="stat-label mb-2">Open Alerts</p>
            <p className="stat-value text-3xl">{student.openAlerts}</p>
          </div>
          <div className="card p-5">
            <p className="stat-label mb-2">Last Active</p>
            <p className="stat-value text-xl">{student.lastActive}</p>
          </div>
        </div>

        {/* Intervention Actions */}
        <div className="card p-6">
          <h3 className="font-display font-semibold text-text-primary mb-4">
            Intervention Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {interventions.map(({label, icon: Icon, color, onClick}) => (
              <button
                key={label}
                onClick={onClick}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border border-bg-border hover:border-current transition-all text-sm font-body ${color}`}>
                <Icon size={14} className="shrink-0" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Existing charts (above tabs) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* <CourseRiskBars />
          <ExplanationPanel /> */}
        </div>

        {/* ── Feature Tabs ── */}
        <div className="flex flex-col gap-0">
          {/* Tab bar */}
          <div className="flex gap-1 overflow-x-auto border-b border-bg-border pb-0 scrollbar-hide">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 px-4 py-3 text-sm font-body border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-accent-blue text-accent-blue"
                    : "border-transparent text-text-secondary hover:text-text-primary hover:border-bg-border"
                }`}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="pt-6">
            {activeTab === "performance" && (
              <CoursePerformance studentId={student.id} />
            )}
            {activeTab === "attendance" && (
              <AttendanceMonitoring studentId={student.id} />
            )}
            {activeTab === "notes" && <AdvisorNotes studentId={student.id} />}
            {activeTab === "degree" && (
              <DegreeProgress studentId={student.id} />
            )}
            {activeTab === "workload" && (
              <WorkloadManagement studentId={student.id} />
            )}
            {activeTab === "reports" && (
              <AcademicReports student={student} studentId={student.id} />
            )}
          </div>
        </div>

        {/* Alerts section */}
        {studentAlerts.length > 0 && (
          <div>
            <h3 className="font-display font-semibold text-text-primary mb-4">
              Student Alerts
            </h3>
            <div className="flex flex-col gap-3">
              {studentAlerts.map((a) => (
                <AlertItem key={a.id} alert={a} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modals (rendered outside the main flow) */}
      {modal === "meeting" && (
        <ScheduleMeetingModal
          student={student}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "message" && (
        <SendMessageModal student={student} onClose={() => setModal(null)} />
      )}
      {modal === "flag" && (
        <FlagReviewModal
          student={student}
          isFlagged={student.flagged ?? false}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "resolve" && (
        <MarkResolvedModal
          student={student}
          studentId={student.id}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}
