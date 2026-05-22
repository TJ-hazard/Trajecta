import { coursePredictions } from '../../data/mockData'

function getProbColor(p) {
  if (p >= 0.6) return { bar: 'bg-risk-high', text: 'text-risk-high' }
  if (p >= 0.35) return { bar: 'bg-risk-medium', text: 'text-risk-medium' }
  return { bar: 'bg-risk-low', text: 'text-risk-low' }
}

export default function CourseRiskBars() {
  const sorted = [...coursePredictions].sort((a, b) => b.failureProbability - a.failureProbability)

  return (
    <div className="card p-6">
      <div className="mb-5">
        <h3 className="font-display font-semibold text-text-primary">Course Failure Risk</h3>
        <p className="text-text-secondary text-xs font-mono mt-0.5">ML-predicted probability of course failure</p>
      </div>
      <div className="flex flex-col gap-4">
        {sorted.map((course) => {
          const pct = Math.round(course.failureProbability * 100)
          const { bar, text } = getProbColor(course.failureProbability)
          return (
            <div key={course.code}>
              <div className="flex items-center justify-between mb-1.5">
                <div>
                  <span className="text-text-primary text-sm font-body">{course.course}</span>
                  <span className="text-text-muted text-xs font-mono ml-2">{course.code}</span>
                </div>
                <span className={`text-sm font-mono font-bold ${text}`}>{pct}%</span>
              </div>
              <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                <div
                  className={`h-full ${bar} rounded-full transition-all duration-700`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
