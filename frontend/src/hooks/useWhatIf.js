import { useState } from 'react'

// ============================================================
// REPLACE simulatePrediction() with your actual ML model call
// Input: scores array [{ code, score }]
// Output: { predictedCgpa: number, delta: number, riskLevel: string }
// ============================================================

function simulatePrediction(baseGpa, scores) {
  // Naive simulation — replace with ML model API call
  const avg = scores.reduce((sum, s) => sum + s.score, 0) / scores.length
  const gradePoint = (avg / 100) * 5
  const predicted = Math.min(5.0, Math.max(0.0, (baseGpa * 0.6 + gradePoint * 0.4)))
  const delta = predicted - baseGpa
  const riskLevel = predicted < 2.0 ? 'high' : predicted < 2.5 ? 'medium' : 'low'
  return { predictedCgpa: +predicted.toFixed(2), delta: +delta.toFixed(2), riskLevel }
}

export function useWhatIf(courses, baseGpa) {
  const [scores, setScores] = useState(
    courses.reduce((acc, c) => ({ ...acc, [c.code]: c.currentScore }), {})
  )

  const updateScore = (code, value) => {
    setScores(prev => ({ ...prev, [code]: Number(value) }))
  }

  const scoreArray = Object.entries(scores).map(([code, score]) => ({ code, score }))
  const result = simulatePrediction(baseGpa, scoreArray)

  return { scores, updateScore, result }
}
