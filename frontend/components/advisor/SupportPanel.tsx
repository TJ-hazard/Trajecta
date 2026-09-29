"use client";

import { CalendarPlus, MessageSquarePlus } from "lucide-react";
import { useState } from "react";

import { useStudentData } from "@/components/student/StudentDataProvider";
import { ErrorState } from "@/components/ui/Loading";
import { api } from "@/lib/api";
import type { InterventionType } from "@/lib/types";
import { useApi } from "@/lib/useApi";

const TYPES: { value: InterventionType; label: string }[] = [
  { value: "meeting", label: "Meeting" },
  { value: "tutoring_referral", label: "Tutoring referral" },
  { value: "counselling_referral", label: "Counselling referral" },
  { value: "course_load_review", label: "Course load review" },
  { value: "other", label: "Other" },
];
const TYPE_LABEL = Object.fromEntries(TYPES.map((t) => [t.value, t.label]));

const FIELD = "w-full card-elevated px-3 py-2 text-sm outline-none focus:border-accent-blue placeholder:text-text-muted";

// Advisor notes and planned interventions for one student (kept in the demo's memory).
export default function SupportPanel({ focus }: { focus?: "note" | "intervention" }) {
  const { id, detail } = useStudentData();
  const support = useApi(() => Promise.all([api.notes(id), api.interventions(id)]), [id], { keepPrevious: true });

  const [note, setNote] = useState("");
  const [form, setForm] = useState({ type: "meeting" as InterventionType, title: "", course_code: "", scheduled_for: "", details: "" });
  const [saving, setSaving] = useState<"note" | "intervention" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async (kind: "note" | "intervention") => {
    setSaving(kind);
    setError(null);
    try {
      if (kind === "note") {
        await api.addNote(id, note.trim());
        setNote("");
      } else {
        await api.addIntervention(id, {
          type: form.type,
          title: form.title.trim(),
          ...(form.course_code && { course_code: form.course_code }),
          ...(form.scheduled_for && { scheduled_for: form.scheduled_for }),
          ...(form.details.trim() && { details: form.details.trim() }),
        });
        setForm({ ...form, title: "", details: "", scheduled_for: "" });
      }
      support.reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(null);
    }
  };

  if (support.error && !support.data) return <ErrorState message={support.error} onRetry={support.reload} />;
  const [notes, interventions] = support.data ?? [{ notes: [] }, { interventions: [] }];

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <section className="space-y-4">
        <form
          className="card p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (note.trim()) save("note");
          }}
        >
          <h3 className="flex items-center gap-2 font-display font-semibold">
            <MessageSquarePlus size={16} className="text-accent-blue" /> Add a note
          </h3>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            autoFocus={focus === "note"}
            rows={3}
            placeholder="e.g. Called student; agreed to attend CSC 301 tutorials on Wednesdays."
            className={`${FIELD} mt-3 resize-y`}
          />
          <button disabled={!note.trim() || saving === "note"} className="btn-primary mt-3 disabled:opacity-40">
            {saving === "note" ? "Saving…" : "Save note"}
          </button>
        </form>

        <div>
          <h3 className="stat-label mb-3">Notes ({notes.notes.length})</h3>
          {notes.notes.length === 0 && <p className="text-sm text-text-secondary">No notes yet.</p>}
          <ul className="space-y-3">
            {[...notes.notes].reverse().map((n) => (
              <li key={n.id} className="card p-4">
                <p className="text-sm whitespace-pre-wrap">{n.text}</p>
                <p className="text-xs text-text-muted font-mono mt-2">
                  {n.author} · Week {n.week}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-4">
        <form
          className="card p-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (form.title.trim()) save("intervention");
          }}
        >
          <h3 className="flex items-center gap-2 font-display font-semibold">
            <CalendarPlus size={16} className="text-accent-cyan" /> Plan an intervention
          </h3>
          <div className="grid sm:grid-cols-2 gap-3 mt-3">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as InterventionType })}
              className={FIELD}
              aria-label="Type"
            >
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <select
              value={form.course_code}
              onChange={(e) => setForm({ ...form, course_code: e.target.value })}
              className={FIELD}
              aria-label="Course"
            >
              <option value="">All courses</option>
              {detail.courses.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            autoFocus={focus === "intervention"}
            placeholder="Title, e.g. Check-in on missed coursework"
            className={`${FIELD} mt-3`}
          />
          <input
            type="datetime-local"
            value={form.scheduled_for}
            onChange={(e) => setForm({ ...form, scheduled_for: e.target.value })}
            className={`${FIELD} mt-3 [color-scheme:dark]`}
            aria-label="Scheduled for"
          />
          <textarea
            value={form.details}
            onChange={(e) => setForm({ ...form, details: e.target.value })}
            rows={2}
            placeholder="Details (optional)"
            className={`${FIELD} mt-3 resize-y`}
          />
          <button disabled={!form.title.trim() || saving === "intervention"} className="btn-primary mt-3 disabled:opacity-40">
            {saving === "intervention" ? "Saving…" : "Add intervention"}
          </button>
        </form>

        <div>
          <h3 className="stat-label mb-3">Interventions ({interventions.interventions.length})</h3>
          {interventions.interventions.length === 0 && (
            <p className="text-sm text-text-secondary">None planned yet.</p>
          )}
          <ul className="space-y-3">
            {[...interventions.interventions].reverse().map((i) => (
              <li key={i.id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold">{i.title}</p>
                  <span className="text-xs font-mono text-accent-cyan whitespace-nowrap">{TYPE_LABEL[i.type]}</span>
                </div>
                {i.details && <p className="text-sm text-text-secondary mt-1">{i.details}</p>}
                <p className="text-xs text-text-muted font-mono mt-2">
                  {i.course_code ?? "All courses"}
                  {i.scheduled_for && ` · ${i.scheduled_for.replace("T", " ")}`} · planned week {i.week}
                </p>
              </li>
            ))}
          </ul>
        </div>
        {error && <p className="text-sm text-risk-high">{error}</p>}
      </section>
    </div>
  );
}
