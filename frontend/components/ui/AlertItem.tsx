import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";

import type { Alert } from "@/lib/types";

const config = {
  high: { icon: CircleAlert, color: "text-risk-high", bg: "bg-risk-high/10 border-risk-high/20" },
  medium: { icon: TriangleAlert, color: "text-risk-medium", bg: "bg-risk-medium/10 border-risk-medium/20" },
};

interface Props {
  alert: Alert;
  showStudent?: boolean;
  onAcknowledge?: (id: string) => void;
}

export default function AlertItem({ alert, showStudent = false, onAcknowledge }: Props) {
  const { icon: Icon, color, bg } = config[alert.severity];
  const done = alert.status !== "open";

  return (
    <div className={`border rounded-xl p-4 flex gap-3 ${bg} ${done ? "opacity-50" : ""}`}>
      <Icon size={18} className={`${color} mt-0.5 shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className="text-text-primary text-sm font-semibold">
          {showStudent && <span className="text-text-secondary font-normal">{alert.student_name} · </span>}
          {alert.title}
        </p>
        <p className="text-text-secondary text-sm mt-0.5">{alert.message}</p>
        <p className="text-text-muted text-xs font-mono mt-1">
          Week {alert.week}
          {done && ` · ${alert.status}`}
        </p>
      </div>
      {!done && onAcknowledge && (
        <button
          onClick={() => onAcknowledge(alert.id)}
          title="Acknowledge"
          className="shrink-0 p-1 h-fit text-text-secondary hover:text-text-primary transition-colors"
        >
          <CircleCheck size={16} />
        </button>
      )}
    </div>
  );
}
