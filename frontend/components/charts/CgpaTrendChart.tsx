"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { HistorySemester, Range } from "@/lib/types";

// Past CGPA per semester, then this semester's projection with its low–high range.
export default function CgpaTrendChart({ history, projected }: { history: HistorySemester[]; projected: Range }) {
  const data: { label: string; cgpa?: number; projected?: number; range?: [number, number] }[] = history.map(
    (s, i) => ({
      label: `${s.level}L ${s.semester === "First" ? "1st" : "2nd"}`,
      cgpa: s.cgpa,
      // connect the dashed projection line to the last actual point
      ...(i === history.length - 1 && { projected: s.cgpa, range: [s.cgpa, s.cgpa] as [number, number] }),
    }),
  );
  data.push({ label: "Now (proj.)", projected: projected.expected, range: [projected.low, projected.high] });

  return (
    <ResponsiveContainer width="100%" height={200}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -20 }}>
        <CartesianGrid stroke="#EEE7DC" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "#9A9184", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fill: "#9A9184", fontSize: 11 }} axisLine={false} tickLine={false} />
        <ReferenceLine y={2.4} stroke="#B7791F" strokeDasharray="4 4" strokeOpacity={0.4} />
        <Tooltip
          contentStyle={{ background: "#FFFFFF", border: "1px solid #EEE7DC", borderRadius: 8, fontSize: 12 }}
          formatter={(v, name) =>
            name === "range" && Array.isArray(v)
              ? [`${Number(v[0]).toFixed(2)}–${Number(v[1]).toFixed(2)}`, "Projected range"]
              : [Number(v).toFixed(2), name === "cgpa" ? "CGPA" : "Projected CGPA"]
          }
        />
        <Area dataKey="range" stroke="none" fill="#3D6B4F" fillOpacity={0.15} />
        <Line dataKey="cgpa" stroke="#3D6B4F" strokeWidth={2} dot={{ r: 3, fill: "#3D6B4F" }} />
        <Line dataKey="projected" stroke="#3D6B4F" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
