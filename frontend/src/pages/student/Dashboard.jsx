import { TrendingDown, TrendingUp, BookOpen, AlertTriangle, Brain } from 'lucide-react'
import { cgpaData, currentStudent, planningRecommendations, alertsData } from '../../data/mockData'
import StatCard from '../../components/shared/StatCard'
import RiskBadge from '../../components/shared/RiskBadge'
import PageHeader from '../../components/shared/PageHeader'
import CgpaTrendChart from '../../components/student/CgpaTrendChart'
import CourseRiskBars from '../../components/student/CourseRiskBars'
import ExplanationPanel from '../../components/student/ExplanationPanel'

const recIconMap = { warning: AlertTriangle, action: Brain, info: BookOpen }
const recColorMap = { warning: 'text-risk-medium bg-risk-medium/10', action: 'text-accent-blue bg-accent-blue/10', info: 'text-accent-cyan bg-accent-cyan/10' }

export default function StudentDashboard() {
  const unread = alertsData.filter(a => !a.read).length
  const TrendIcon = cgpaData.trend === 'up' ? TrendingUp : TrendingDown

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Hello, ${currentStudent.name.split(' ')[0]} 👋`}
        subtitle={`${currentStudent.program} · ${currentStudent.level} · Advisor: ${currentStudent.advisor}`}
      />

      {/* Alert Banner */}
      {unread > 0 && (
        <div className="flex items-center gap-3 p-4 bg-risk-high/10 border border-risk-high/20 rounded-xl">
          <AlertTriangle size={16} className="text-risk-high shrink-0" />
          <p className="text-text-primary text-sm font-body flex-1">
            You have <strong>{unread} unread alert{unread > 1 ? 's' : ''}</strong> requiring attention.
          </p>
          <a href="/student/alerts" className="text-risk-high text-xs font-mono hover:underline shrink-0">View →</a>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Current CGPA"
          value={cgpaData.current.toFixed(2)}
          sub="This semester"
          icon={BookOpen}
          accent
        />
        <StatCard
          label="Predicted CGPA"
          value={cgpaData.predicted.toFixed(2)}
          sub={cgpaData.trend === 'down' ? `▼ ${(cgpaData.current - cgpaData.predicted).toFixed(2)} projected drop` : `▲ ${(cgpaData.predicted - cgpaData.current).toFixed(2)} projected gain`}
          icon={TrendIcon}
          trend={cgpaData.trend}
        />
        <StatCard
          label="Risk Level"
          value={<RiskBadge level={cgpaData.riskLevel} />}
          sub="ML classification"
          icon={AlertTriangle}
        />
        <StatCard
          label="Active Alerts"
          value={unread}
          sub={unread === 0 ? 'All clear' : 'Action needed'}
          icon={AlertTriangle}
          trend={unread > 0 ? 'down' : 'up'}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <CgpaTrendChart />
        </div>
        <CourseRiskBars />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExplanationPanel />

        {/* Planning Recommendations */}
        <div className="card p-6">
          <div className="mb-5">
            <h3 className="font-display font-semibold text-text-primary">Academic Recommendations</h3>
            <p className="text-text-secondary text-xs font-mono mt-0.5">Personalized actions based on predictions</p>
          </div>
          <div className="flex flex-col gap-3">
            {planningRecommendations.map((rec, i) => {
              const Icon = recIconMap[rec.type]
              return (
                <div key={i} className="flex gap-3 p-3.5 bg-bg-elevated rounded-xl border border-bg-border">
                  <div className={`p-2 rounded-lg shrink-0 ${recColorMap[rec.type]}`}>
                    <Icon size={14} />
                  </div>
                  <div>
                    <p className="text-text-primary text-sm font-display font-semibold">{rec.title}</p>
                    <p className="text-text-secondary text-xs font-body mt-0.5">{rec.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
