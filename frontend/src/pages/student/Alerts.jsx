import { useState } from 'react'
import { alertsData } from '../../data/mockData'
import PageHeader from '../../components/shared/PageHeader'
import AlertItem from '../../components/shared/AlertItem'
import { Bell, CheckCheck } from 'lucide-react'

export default function StudentAlerts() {
  const [alerts, setAlerts] = useState(alertsData)
  const unread = alerts.filter(a => !a.read).length

  const markRead = (id) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a))
  const markAll = () => setAlerts(prev => prev.map(a => ({ ...a, read: true })))

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Alerts & Notifications"
        subtitle={unread > 0 ? `${unread} unread alert${unread > 1 ? 's' : ''}` : 'All caught up'}
        action={
          unread > 0 && (
            <button onClick={markAll} className="btn-ghost flex items-center gap-2">
              <CheckCheck size={14} />Mark all read
            </button>
          )
        }
      />

      {alerts.length === 0 ? (
        <div className="card p-16 text-center">
          <Bell size={32} className="text-text-muted mx-auto mb-3" />
          <p className="text-text-secondary font-body">No alerts at this time.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {!alerts.some(a => !a.read) ? null : (
            <p className="text-text-secondary text-xs font-mono uppercase tracking-widest px-1">Unread</p>
          )}
          {alerts.filter(a => !a.read).map(a => (
            <AlertItem key={a.id} alert={a} onRead={markRead} />
          ))}

          {alerts.some(a => a.read) && alerts.some(a => !a.read) && (
            <p className="text-text-secondary text-xs font-mono uppercase tracking-widest px-1 mt-2">Earlier</p>
          )}
          {alerts.filter(a => a.read).map(a => (
            <AlertItem key={a.id} alert={a} />
          ))}
        </div>
      )}
    </div>
  )
}
