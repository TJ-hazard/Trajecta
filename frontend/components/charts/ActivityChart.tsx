"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Weekly online activity for one course against the class median.
export default function ActivityChart({ weekly, median, height = 160 }: { weekly: number[]; median: number; height?: number }) {
  const data = weekly.map((clicks, i) => ({ week: `W${i + 1}`, clicks }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid stroke="#1e2640" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" tick={{ fill: "#8892a4", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "#8892a4", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: "#1a2035" }}
          contentStyle={{ background: "#1a2035", border: "1px solid #1e2640", borderRadius: 8, fontSize: 12 }}
          formatter={(v) => [v, "Activity"]}
        />
        <ReferenceLine
          y={median}
          stroke="#8892a4"
          strokeDasharray="4 4"
          label={{ value: "class median", fill: "#8892a4", fontSize: 10, position: "insideTopRight" }}
        />
        <Bar dataKey="clicks" fill="#4f8ef7" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
