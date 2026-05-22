import { advisorStudents, advisorAlerts } from '../../data/mockData'
import PageHeader from '../../components/shared/PageHeader'
import StatCard from '../../components/shared/StatCard'
import RiskBadge from '../../components/shared/RiskBadge'
import AlertItem from '../../components/shared/AlertItem'
import { Users, AlertTriangle, TrendingDown, CheckCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function AdvisorDashboard() {
  const navigate = useNavigate()
  const highRisk = advisorStudents.filter(s => s.risk === 'high').length
  const medRisk = advisorStudents.filter(s => s.risk === 'medium').length
  const unread = advisorAlerts.filter(a => !a.read)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Advisor Dashboard"
        subtitle="Overview of your students' academic performance and risk levels"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={advisorStudents.length} sub="Under your advisory" icon={Users} />
        <StatCard label="High Risk" value={highRisk} sub="Immediate attention" icon={AlertTriangle} trend="down" />
        <StatCard label="Medium Risk" value={medRisk} sub="Monitoring needed" icon={TrendingDown} />
        <StatCard label="Good Standing" value={advisorStudents.length - highRisk - medRisk} sub="Low risk" icon={CheckCircle} trend="up" />
      </div>

      {/* High Risk Students */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-display font-semibold text-text-primary">High Risk Students</h3>
            <p className="text-text-secondary text-xs font-mono mt-0.5">Students requiring immediate intervention</p>
          </div>
          <button onClick={() => navigate('/advisor/students')} className="btn-ghost text-xs">
            View all →
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {advisorStudents.filter(s => s.risk === 'high').map(student => (
            <div
              key={student.id}
              onClick={() => navigate(`/advisor/students/${student.id}`)}
              className="flex items-center gap-4 p-4 bg-bg-elevated rounded-xl border border-bg-border hover:border-risk-high/30 cursor-pointer transition-all"
            >
              <div className="w-9 h-9 rounded-full bg-risk-high/20 border border-risk-high/30 flex items-center justify-center shrink-0">
                <span className="text-risk-high text-xs font-display font-bold">
                  {student.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-text-primary text-sm font-display font-semibold">{student.name}</p>
                <p className="text-text-secondary text-xs font-mono">{student.id} · {student.level}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-text-primary font-mono text-sm">{student.cgpa.toFixed(2)} <span className="text-risk-high">→ {student.predictedCgpa.toFixed(2)}</span></p>
                <p className="text-text-muted text-xs font-mono">Current → Predicted</p>
              </div>
              <RiskBadge level={student.risk} />
              {student.alertCount > 0 && (
                <span className="bg-risk-high text-white text-xs font-mono px-1.5 py-0.5 rounded-full">
                  {student.alertCount}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Unread Advisor Alerts */}
      {unread.length > 0 && (
        <div>
          <h3 className="font-display font-semibold text-text-primary mb-4">Recent Alerts</h3>
          <div className="flex flex-col gap-3">
            {unread.slice(0, 3).map(a => (
              <AlertItem key={a.id} alert={a} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
