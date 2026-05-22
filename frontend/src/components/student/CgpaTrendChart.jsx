import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Dot
} from 'recharts'
import { cgpaHistory } from '../../data/mockData'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="bg-bg-elevated border border-bg-border rounded-lg p-3 shadow-xl">
      <p className="text-text-secondary text-xs font-mono mb-1">{label}</p>
      <p className="text-text-primary font-display font-bold text-lg">{d.value?.toFixed(2)}</p>
      <p className={`text-xs font-mono ${d.payload.type === 'predicted' ? 'text-accent-cyan' : 'text-accent-blue'}`}>
        {d.payload.type === 'predicted' ? '◆ Predicted' : '● Actual'}
      </p>
    </div>
  )
}

const CustomDot = (props) => {
  const { cx, cy, payload } = props
  if (payload.type === 'predicted') {
    return <Dot cx={cx} cy={cy} r={5} fill="#22d3ee" stroke="#0a0c14" strokeWidth={2} />
  }
  return <Dot cx={cx} cy={cy} r={5} fill="#4f8ef7" stroke="#0a0c14" strokeWidth={2} />
}

export default function CgpaTrendChart() {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-display font-semibold text-text-primary">CGPA Trajectory</h3>
          <p className="text-text-secondary text-xs font-mono mt-0.5">Actual vs. ML-predicted performance</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-text-secondary">
            <span className="w-3 h-0.5 bg-accent-blue inline-block rounded" />Actual
          </span>
          <span className="flex items-center gap-1.5 text-text-secondary">
            <span className="w-3 h-0.5 bg-accent-cyan inline-block rounded border-dashed" />Predicted
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={cgpaHistory} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e2640" />
          <XAxis dataKey="semester" tick={{ fill: '#8892a4', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
          <YAxis domain={[1.5, 4.5]} tick={{ fill: '#8892a4', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={2.0} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.5} label={{ value: 'Min 2.0', fill: '#ef4444', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
          <Line
            type="monotone"
            dataKey="cgpa"
            stroke="#4f8ef7"
            strokeWidth={2.5}
            dot={<CustomDot />}
            strokeDasharray={(_, index) => index >= 4 ? '6 3' : '0'}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
