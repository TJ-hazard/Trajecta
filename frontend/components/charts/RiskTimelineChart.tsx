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
            <stop offset="0%" stopColor="#B42318" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#B42318" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#EEE7DC" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" tick={{ fill: "#9A9184", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          domain={[0, 100]}
          ticks={[0, 50, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fill: "#9A9184", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        {thresholds && (
          <>
            <ReferenceLine y={thresholds.high * 100} stroke="#B42318" strokeDasharray="4 4" strokeOpacity={0.5} />
            <ReferenceLine y={thresholds.medium * 100} stroke="#B7791F" strokeDasharray="4 4" strokeOpacity={0.5} />
          </>
        )}
        <Tooltip
          contentStyle={{ background: "#FFFFFF", border: "1px solid #EEE7DC", borderRadius: 8, fontSize: 12 }}
          labelStyle={{ color: "#9A9184" }}
          formatter={(v) => [`${v}%`, "Risk"]}
        />
        <Area type="monotone" dataKey="risk" stroke="#B42318" strokeWidth={2} fill="url(#riskFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}
