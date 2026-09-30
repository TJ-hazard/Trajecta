"use client";

import {
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Scatter,
  ComposedChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface Props {
  bins: { predicted: number; actual: number; n: number }[];
}

// Predicted risk vs. how often students in that group actually failed or withdrew.
// Points on the diagonal mean the percentages can be taken at face value.
export default function CalibrationChart({ bins }: Props) {
  const data = bins.map((b) => ({
    predicted: Math.round(b.predicted * 100),
    actual: Math.round(b.actual * 100),
    diagonal: Math.round(b.predicted * 100),
    n: b.n,
  }));
  return (
    <ResponsiveContainer width="100%" height={240}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 16, left: -8 }}>
        <CartesianGrid stroke="#EEE7DC" strokeDasharray="3 3" />
        <XAxis
          type="number"
          dataKey="predicted"
          domain={[0, 100]}
          ticks={[0, 25, 50, 75, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fill: "#9A9184", fontSize: 11 }}
          label={{ value: "Predicted risk", position: "insideBottom", offset: -10, fill: "#9A9184", fontSize: 11 }}
        />
        <YAxis
          type="number"
          domain={[0, 100]}
          ticks={[0, 25, 50, 75, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fill: "#9A9184", fontSize: 11 }}
        />
        <Tooltip
          contentStyle={{ background: "#FFFFFF", border: "1px solid #EEE7DC", borderRadius: 8, fontSize: 12 }}
          labelFormatter={(v) => `Predicted ${v}%`}
          formatter={(v, name) => (name === "actual" ? [`${v}%`, "Actually at risk"] : [null, null])}
        />
        <Line dataKey="diagonal" stroke="#9A9184" strokeDasharray="4 4" dot={false} activeDot={false} />
        <Scatter dataKey="actual" fill="#3D6B4F" />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
