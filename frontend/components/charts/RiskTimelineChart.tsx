"use client";

import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Point {
  week: number;
  probability: number;
}

interface Props {
  points: Point[];
  thresholds?: { medium: number; high: number };
  height?: number;
  compact?: boolean;
}

export default function RiskTimelineChart({ points, thresholds, height = 180, compact = false }: Props) {
  const data = points.map((p) => ({ week: `W${p.week}`, risk: Math.round(p.probability * 100) }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: compact ? -14 : -8 }}>
        <defs>
          <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#1e2640" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" tick={{ fill: "#8892a4", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          domain={[0, 100]}
          ticks={[0, 50, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fill: "#8892a4", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        {thresholds && (
          <>
            <ReferenceLine y={thresholds.high * 100} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.5} />
            <ReferenceLine y={thresholds.medium * 100} stroke="#f59e0b" strokeDasharray="4 4" strokeOpacity={0.5} />
          </>
        )}
        <Tooltip
          contentStyle={{ background: "#1a2035", border: "1px solid #1e2640", borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: "#8892a4" }}
          formatter={(v) => [`${v}%`, "Risk"]}
        />
        <Area type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} fill="url(#riskFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
