export default function RiskBadge({ level }) {
  const map = {
    low: 'risk-badge-low',
    medium: 'risk-badge-medium',
    high: 'risk-badge-high',
  }
  return (
    <span className={map[level] || 'risk-badge-low'}>
      {level?.toUpperCase()}
    </span>
  )
}
