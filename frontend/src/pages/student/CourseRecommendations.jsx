import { useState } from 'react'
import { coursePredictions, planningRecommendations, whatIfCourses } from '../../data/mockData'
import PageHeader from '../../components/shared/PageHeader'
import RiskBadge from '../../components/shared/RiskBadge'
import { BookOpen, Clock, AlertTriangle, Brain, Info } from 'lucide-react'

const recIcons = { warning: AlertTriangle, action: Brain, info: Info }
const recColors = {
  warning: 'bg-risk-medium/10 border-risk-medium/20 text-risk-medium',
  action: 'bg-accent-blue/10 border-accent-blue/20 text-accent-blue',
  info: 'bg-accent-cyan/10 border-accent-cyan/20 text-accent-cyan',
}

function riskFromProb(p) {
  if (p >= 0.6) return 'high'
  if (p >= 0.35) return 'medium'
  return 'low'
}

export default function CourseRecommendations() {
  const [creditLimit, setCreditLimit] = useState(15)
  const totalCredits = whatIfCourses.reduce((s, c) => s + c.credits, 0)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Course Planning"
        subtitle="Personalized recommendations to optimize your academic load"
      />

      {/* Credit Load Advisor */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <Clock size={16} className="text-accent-blue" />
          <h3 className="font-display font-semibold text-text-primary">Semester Credit Load</h3>
        </div>
        <div className="flex items-center gap-6 mb-4">
          <div>
            <p className="stat-label mb-1">Current Enrolled</p>
            <p className="font-display font-bold text-2xl text-text-primary">{totalCredits} credits</p>
          </div>
          <div className="w-px h-10 bg-bg-border" />
          <div>
            <p className="stat-label mb-1">Recommended Max</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={creditLimit}
                onChange={e => setCreditLimit(Number(e.target.value))}
                min={9} max={24}
                className="w-16 bg-bg-elevated border border-bg-border rounded-lg px-2 py-1 font-display font-bold text-2xl text-text-primary text-center focus:outline-none focus:border-accent-blue"
              />
              <span className="text-text-secondary text-sm font-mono">credits</span>
            </div>
          </div>
          {totalCredits > creditLimit && (
            <div className="flex items-center gap-2 p-3 bg-risk-medium/10 border border-risk-medium/20 rounded-xl">
              <AlertTriangle size={14} className="text-risk-medium" />
              <p className="text-risk-medium text-xs font-mono">
                {totalCredits - creditLimit} credits over recommendation
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Current Courses with Risk */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <BookOpen size={16} className="text-accent-blue" />
          <h3 className="font-display font-semibold text-text-primary">Enrolled Courses</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-bg-border">
                <th className="text-left stat-label py-3 pr-4">Course</th>
                <th className="text-left stat-label py-3 pr-4">Code</th>
                <th className="text-left stat-label py-3 pr-4">Credits</th>
                <th className="text-left stat-label py-3 pr-4">Failure Risk</th>
                <th className="text-left stat-label py-3">Risk Level</th>
              </tr>
            </thead>
            <tbody>
              {coursePredictions.map(course => (
                <tr key={course.code} className="border-b border-bg-border/50 hover:bg-bg-elevated/50 transition-colors">
                  <td className="py-3 pr-4 text-text-primary text-sm font-body">{course.course}</td>
                  <td className="py-3 pr-4 text-text-muted text-xs font-mono">{course.code}</td>
                  <td className="py-3 pr-4 text-text-secondary text-sm font-mono">{course.credits}</td>
                  <td className="py-3 pr-4 text-text-primary text-sm font-mono">
                    {Math.round(course.failureProbability * 100)}%
                  </td>
                  <td className="py-3">
                    <RiskBadge level={riskFromProb(course.failureProbability)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      <div>
        <h3 className="font-display font-semibold text-text-primary mb-4">AI Planning Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {planningRecommendations.map((rec, i) => {
            const Icon = recIcons[rec.type]
            return (
              <div key={i} className={`flex gap-4 p-5 rounded-xl border ${recColors[rec.type]}`}>
                <Icon size={18} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-display font-semibold text-text-primary text-sm">{rec.title}</p>
                  <p className="text-text-secondary text-xs font-body mt-1">{rec.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
