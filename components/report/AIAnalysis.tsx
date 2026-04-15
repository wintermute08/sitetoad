'use client'

import { SiteAnalysis } from '@/types'

interface Props {
  analysis: SiteAnalysis
}

function ReadinessScore({ score }: { score: number }) {
  let colorClass = 'text-red-600'
  let bgClass = 'bg-red-50 border-red-200'
  let label = 'Not Ready'
  if (score >= 76) {
    colorClass = 'text-green-600'
    bgClass = 'bg-green-50 border-green-200'
    label = 'Ready to Advertise'
  } else if (score >= 51) {
    colorClass = 'text-yellow-600'
    bgClass = 'bg-yellow-50 border-yellow-200'
    label = 'Almost Ready'
  }

  return (
    <div className={`rounded-xl border p-6 text-center ${bgClass}`}>
      <div className={`text-6xl font-bold ${colorClass} mb-1`}>{score}</div>
      <div className={`text-sm font-semibold ${colorClass}`}>{label}</div>
      <div className="text-xs text-gray-500 mt-1">Advertising Readiness Score</div>
    </div>
  )
}

export function AIAnalysis({ analysis }: Props) {
  return (
    <div className="space-y-6">
      {/* Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ReadinessScore score={analysis.advertisingReadinessScore} />
        <div className="sm:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-2">What this site does</h4>
          <p className="text-sm text-gray-600 mb-4">{analysis.whatItDoes}</p>
          <h4 className="font-semibold text-gray-900 mb-2">Target audience</h4>
          <p className="text-sm text-gray-600">{analysis.targetAudienceInference}</p>
        </div>
      </div>

      {/* Readiness reason */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="font-semibold text-gray-900 mb-2">Readiness Assessment</h4>
        <p className="text-sm text-gray-600">{analysis.advertisingReadinessReason}</p>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Strengths</h4>
          <ul className="space-y-2">
            {analysis.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <svg className="w-4 h-4 text-green-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Weaknesses</h4>
          <ul className="space-y-2">
            {analysis.weaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <svg className="w-4 h-4 text-red-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Key Insight */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <span className="text-2xl">💡</span>
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">Key Insight</h4>
            <p className="text-sm text-blue-800">{analysis.keyInsight}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
