import { useWhatIf } from '../../hooks/useWhatIf'
import { cgpaData, whatIfCourses } from '../../data/mockData'
import PageHeader from '../../components/shared/PageHeader'
import RiskBadge from '../../components/shared/RiskBadge'
import { FlaskConical, TrendingUp, TrendingDown } from 'lucide-react'

function gradeLabel(score) {
  if (score >= 70) return { label: 'A', color: 'text-risk-low' }
  if (score >= 60) return { label: 'B', color: 'text-accent-blue' }
  if (score >= 50) return { label: 'C', color: 'text-risk-medium' }
  if (score >= 45) return { label: 'D', color: 'text-risk-medium' }
  return { label: 'F', color: 'text-risk-high' }
}

export default function WhatIfAnalysis() {
  const { scores, updateScore, result } = useWhatIf(whatIfCourses, cgpaData.current)
  const delta = result.predictedCgpa - cgpaData.current
  const isUp = delta >= 0

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="What-If Analysis"
        subtitle="Simulate different score scenarios to preview your predicted CGPA"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sliders */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center gap-2 mb-6">
            <FlaskConical size={16} className="text-accent-cyan" />
            <h3 className="font-display font-semibold text-text-primary">Adjust Scores</h3>
          </div>

          <div className="flex flex-col gap-6">
            {whatIfCourses.map(course => {
              const score = scores[course.code]
              const { label, color } = gradeLabel(score)
              return (
                <div key={course.code}>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="text-text-primary text-sm font-body">{course.name}</span>
                      <span className="text-text-muted text-xs font-mono ml-2">{course.code}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-display font-bold text-sm ${color}`}>{label}</span>
                      <span className="text-text-primary font-mono text-sm w-8 text-right">{score}%</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={score}
                    onChange={e => updateScore(course.code, e.target.value)}
                    className="w-full h-1.5 appearance-none rounded-full bg-bg-elevated cursor-pointer
                      [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
                      [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full
                      [&::-webkit-slider-thumb]:bg-accent-blue [&::-webkit-slider-thumb]:cursor-pointer
                      [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-accent-blue/40
                      [&::-webkit-slider-track]:rounded-full"
                    style={{
                      background: `linear-gradient(to right, #4f8ef7 ${score}%, #1a2035 ${score}%)`
                    }}
                  />
                  <div className="flex justify-between text-text-muted text-xs font-mono mt-1">
                    <span>0</span><span>50</span><span>100</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Results Panel */}
        <div className="flex flex-col gap-4">
          <div className="card p-6 border-accent-blue/20">
            <p className="stat-label mb-3">Predicted CGPA</p>
            <p className="font-display font-bold text-5xl text-text-primary">{result.predictedCgpa.toFixed(2)}</p>
            <div className={`flex items-center gap-1.5 mt-3 text-sm font-mono ${isUp ? 'text-risk-low' : 'text-risk-high'}`}>
              {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{isUp ? '+' : ''}{delta.toFixed(2)} from current</span>
            </div>
          </div>

          <div className="card p-5">
            <p className="stat-label mb-3">Risk Classification</p>
            <RiskBadge level={result.riskLevel} />
            <p className="text-text-secondary text-xs font-mono mt-3">
              {result.riskLevel === 'high' && 'Academic probation risk. Seek advisor intervention.'}
              {result.riskLevel === 'medium' && 'Moderate risk. Consider reducing course load.'}
              {result.riskLevel === 'low' && 'Good standing. Keep up current performance.'}
            </p>
          </div>

          <div className="card p-5 bg-accent-cyan/5 border-accent-cyan/20">
            <p className="text-accent-cyan text-xs font-mono mb-2">ML MODEL NOTE</p>
            <p className="text-text-secondary text-xs font-body">
              This simulation uses a simplified weighted model. Replace the{' '}
              <code className="text-accent-cyan font-mono">simulatePrediction()</code>{' '}
              function in <code className="text-accent-cyan font-mono">hooks/useWhatIf.js</code> with your trained model's API call.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
