import ActivityChart from "@/components/charts/ActivityChart";
import { pct } from "@/lib/format";
import type { CourseDetail } from "@/lib/types";

const ATTENDANCE_WARNING = 75;
const ATTENDANCE_CRITICAL = 60;

export function AttendanceMeter({ attendance }: { attendance: CourseDetail["attendance"] }) {
  const { rate, attended, held } = attendance;
  const color = rate < ATTENDANCE_CRITICAL ? "bg-risk-high" : rate < ATTENDANCE_WARNING ? "bg-risk-medium" : "bg-risk-low";
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>
          <span className="font-mono">{rate.toFixed(0)}%</span>{" "}
          <span className="text-text-secondary">
            ({attended}/{held} classes)
          </span>
        </span>
        <span className="text-text-muted text-xs">alert below {ATTENDANCE_WARNING}%</span>
      </div>
      <div className="relative h-2 mt-2 rounded-full bg-bg-elevated overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${rate}%` }} />
        <div className="absolute top-0 h-full w-px bg-text-secondary" style={{ left: `${ATTENDANCE_WARNING}%` }} />
      </div>
    </div>
  );
}

export function ActivitySummary({ activity }: { activity: CourseDetail["activity"] }) {
  const stats = [
    { label: "vs. class (semester)", value: pct(activity.activity_vs_class) },
    { label: `vs. class (last ${activity.recent_weeks} wks)`, value: pct(activity.recent_activity_vs_class) },
    { label: "Last active", value: activity.days_since_active <= 1 ? "today" : `${activity.days_since_active} days ago` },
    { label: "Forum posts", value: activity.forum_posts },
  ];
  return (
    <div>
      <ActivityChart weekly={activity.weekly_clicks} median={activity.class_median_weekly_clicks} />
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        {stats.map((s) => (
          <div key={s.label} className="card-elevated p-3">
            <dt className="text-text-muted text-[11px] font-mono uppercase tracking-wider">{s.label}</dt>
            <dd className="font-mono mt-1">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
