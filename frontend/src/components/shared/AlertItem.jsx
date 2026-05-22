import { AlertTriangle, Info, AlertCircle, CheckCircle } from 'lucide-react'

const config = {
  high: { icon: AlertCircle, color: 'text-risk-high', bg: 'bg-risk-high/10 border-risk-high/20' },
  medium: { icon: AlertTriangle, color: 'text-risk-medium', bg: 'bg-risk-medium/10 border-risk-medium/20' },
  low: { icon: Info, color: 'text-risk-low', bg: 'bg-risk-low/10 border-risk-low/20' },
}

export default function AlertItem({ alert, onRead }) {
  const { icon: Icon, color, bg } = config[alert.severity] || config.low
  const date = new Date(alert.timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <div className={`border rounded-xl p-4 flex gap-3 ${bg} ${alert.read ? 'opacity-50' : ''}`}>
      <Icon size={18} className={`${color} mt-0.5 shrink-0`} />
      <div className="flex-1 min-w-0">
        <p className="text-text-primary text-sm font-body">{alert.message}</p>
        <p className="text-text-muted text-xs font-mono mt-1">{date}</p>
      </div>
      {!alert.read && onRead && (
        <button onClick={() => onRead(alert.id)} className="shrink-0 p-1 hover:text-text-primary text-text-secondary transition-colors">
          <CheckCircle size={16} />
        </button>
      )}
    </div>
  )
}
