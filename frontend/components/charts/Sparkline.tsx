// Small static risk chart (SVG, no client JS): weekly probabilities with a High threshold line.

interface Props {
  values: number[]; // 0-1
  threshold?: number;
  width?: number;
  height?: number;
  color?: string;
}

export default function Sparkline({ values, threshold, width = 300, height = 80, color = "#B42318" }: Props) {
  const pad = { l: 30, r: 6, t: 6, b: 18 };
  const X = (i: number) => pad.l + (i / Math.max(1, values.length - 1)) * (width - pad.l - pad.r);
  const Y = (v: number) => height - pad.b - v * (height - pad.t - pad.b);
  const line = values.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${X(values.length - 1)} ${Y(0)} L${X(0)} ${Y(0)} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" aria-label="Weekly risk">
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={width - pad.r} y1={Y(t)} y2={Y(t)} stroke="#EEE7DC" />
          <text x={pad.l - 6} y={Y(t) + 3.5} textAnchor="end" fontSize="10" fill="#9A9184">
            {t * 100}%
          </text>
        </g>
      ))}
      {threshold !== undefined && (
        <line x1={pad.l} x2={width - pad.r} y1={Y(threshold)} y2={Y(threshold)} stroke={color} strokeDasharray="4 4" strokeOpacity={0.5} />
      )}
      {values.map((_, i) => (
        <text key={i} x={X(i)} y={height - 4} textAnchor="middle" fontSize="10" fill="#9A9184">
          W{i + 1}
        </text>
      ))}
      <path d={area} fill={color} fillOpacity={0.1} />
      <path d={line} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
