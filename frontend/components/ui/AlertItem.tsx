import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";

import type { Alert } from "@/lib/types";

const config = {
  high: { icon: CircleAlert, color: "text-risk-high", style: "border-l-risk-high bg-[#FFF8F7]" },
  medium: { icon: TriangleAlert, color: "text-risk-medium", style: "border-l-risk-medium bg-[#FFFBF3]" },
};

interface Props {
  alert: Alert;
  showStudent?: boolean;
  onAcknowledge?: (id: string) => void;
}

export default function AlertItem({ alert, showStudent = false, onAcknowledge }: Props) {
  const { icon: Icon, color, style } = config[alert.severity];
  const done = alert.status !== "open";

  return (
    <div className={`border border-line border-l-4 rounded-[10px] px-4 py-3.5 flex gap-3 ${style} ${done ? "opacity-55" : ""}`}>
      <Icon size={18} className={`${color} mt-0.5 shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className="text-ink text-sm font-semibold">
          {showStudent && <span className="text-ink-2 font-normal">{alert.student_name} · </span>}
          {alert.title}
        </p>
        <p className="text-ink-2 text-[13px] mt-0.5">{alert.message}</p>
        <p className="text-ink-3 text-xs mt-1">
          Week {alert.week}
          {done && ` · ${alert.status}`}
        </p>
      </div>
      {!done && onAcknowledge && (
        <button
          onClick={() => onAcknowledge(alert.id)}
          title="Acknowledge"
          className="shrink-0 p-1 h-fit text-ink-2 hover:text-green transition-colors"
        >
          <CircleCheck size={16} />
        </button>
      )}
    </div>
  );
}
