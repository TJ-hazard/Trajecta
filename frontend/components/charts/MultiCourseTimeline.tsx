"use client";

import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { TimelineResponse } from "@/lib/types";

const PALETTE = ["#3D6B4F", "#1E3048", "#B7791F", "#2B7A78", "#8E4E7A", "#B45C3C", "#6B7FA8"];

// Risk per course across the weeks so far, one line per course.
export default function MultiCourseTimeline({
  timeline,
  thresholds,
}: {
  timeline: TimelineResponse;
  thresholds?: { medium: number; high: number };
}) {
  const weeks = timeline.courses[0]?.points.map((p) => p.week) ?? [];
  const data = weeks.map((w, i) => {
    const row: Record<string, number | string> = { week: `W${w}` };
    for (const c of timeline.courses) row[c.code] = Math.round(c.points[i].probability * 100);
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
        <CartesianGrid stroke="#EEE7DC" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" tick={{ fill: "#9A9184", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          domain={[0, 100]}
          ticks={[0, 25, 50, 75, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fill: "#9A9184", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        {thresholds && (
          <ReferenceLine y={thresholds.high * 100} stroke="#B42318" strokeDasharray="4 4" strokeOpacity={0.4} />
        )}
        <Tooltip
          contentStyle={{ background: "#FFFFFF", border: "1px solid #EEE7DC", borderRadius: 8, fontSize: 12 }}
          formatter={(v, name) => [`${v}%`, name]}
          itemSorter={(item) => -Number(item.value)}
        />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        {timeline.courses.map((c, i) => (
          <Line
            key={c.code}
            dataKey={c.code}
            stroke={PALETTE[i % PALETTE.length]}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 3 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
