import { predictionExplanations } from '../../data/mockData'

export default function ExplanationPanel() {
  const sorted = [...predictionExplanations].sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
  const maxAbs = Math.max(...sorted.map(e => Math.abs(e.impact)))

  return (
    <div className="card p-6">
      <div className="mb-5">
        <h3 className="font-display font-semibold text-text-primary">Prediction Explanation</h3>
        <p className="text-text-secondary text-xs font-mono mt-0.5">SHAP feature impact on predicted CGPA</p>
      </div>
      <div className="flex flex-col gap-3">
        {sorted.map((e, i) => {
          const pct = Math.abs(e.impact) / maxAbs * 100
          const isNeg = e.direction === 'negative'
          return (
            <div key={i} className="flex items-center gap-3">
              <span className={`w-2 h-2 rounded-full shrink-0 ${isNeg ? 'bg-risk-high' : 'bg-risk-low'}`} />
              <span className="text-text-secondary text-xs font-body w-48 shrink-0">{e.factor}</span>
              <div className="flex-1 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-bg-elevated rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${isNeg ? 'bg-risk-high' : 'bg-risk-low'} transition-all duration-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className={`text-xs font-mono w-12 text-right ${isNeg ? 'text-risk-high' : 'text-risk-low'}`}>
                  {e.impact > 0 ? '+' : ''}{e.impact.toFixed(2)}
                </span>
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-text-muted text-xs font-mono mt-4 border-t border-bg-border pt-3">
        Impact values represent SHAP contributions to predicted CGPA delta
      </p>
    </div>
  )
}
