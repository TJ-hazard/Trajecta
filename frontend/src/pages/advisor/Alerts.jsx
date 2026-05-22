import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { advisorAlerts } from '../../data/mockData'
import PageHeader from '../../components/shared/PageHeader'
import AlertItem from '../../components/shared/AlertItem'
import { CheckCheck } from 'lucide-react'

export default function AdvisorAlerts() {
  const [alerts, setAlerts] = useState(advisorAlerts)
  const navigate = useNavigate()
  const unread = alerts.filter(a => !a.read).length

  const markRead = (id) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a))
  const markAll = () => setAlerts(prev => prev.map(a => ({ ...a, read: true })))

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Student Alerts"
        subtitle={`${unread} unread alerts across your student cohort`}
        action={
          unread > 0 && (
            <button onClick={markAll} className="btn-ghost flex items-center gap-2">
              <CheckCheck size={14} />Mark all read
            </button>
          )
        }
      />

      <div className="flex flex-col gap-3">
        {alerts.filter(a => !a.read).length > 0 && (
          <p className="text-text-secondary text-xs font-mono uppercase tracking-widest px-1">Unread</p>
        )}
        {alerts.filter(a => !a.read).map(a => (
          <div key={a.id}>
            <AlertItem alert={a} onRead={markRead} />
            <button
              onClick={() => navigate(`/advisor/students/${a.studentId}`)}
              className="text-accent-blue text-xs font-mono mt-1 ml-9 hover:underline"
            >
              View {a.studentName}'s profile →
            </button>
          </div>
        ))}

        {alerts.some(a => a.read) && alerts.some(a => !a.read) && (
          <p className="text-text-secondary text-xs font-mono uppercase tracking-widest px-1 mt-2">Earlier</p>
        )}
        {alerts.filter(a => a.read).map(a => (
          <AlertItem key={a.id} alert={a} />
        ))}
      </div>
    </div>
  )
}
