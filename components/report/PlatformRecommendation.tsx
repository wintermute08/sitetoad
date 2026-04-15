'use client'

import { PlatformRecommendation as PlatformRecommendationType } from '@/types'

interface Props {
  recommendation: PlatformRecommendationType
}

function Stars({ score, max = 5 }: { score: number; max?: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <svg
          key={i}
          className={`w-5 h-5 ${i < score ? 'text-yellow-400' : 'text-gray-200'}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

function PlatformCard({ name, data, color }: {
  name: string
  data: PlatformRecommendationType['meta'] | PlatformRecommendationType['google']
  color: 'blue' | 'green'
}) {
  const colorMap = {
    blue: { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-600 text-white', text: 'text-blue-700' },
    green: { bg: 'bg-green-50', border: 'border-green-200', badge: 'bg-green-600 text-white', text: 'text-green-700' },
  }
  const c = colorMap[color]

  return (
    <div className={`rounded-xl border ${c.border} ${c.bg} p-6 flex flex-col gap-4`}>
      <div className="flex items-center justify-between">
        <span className={`text-xs font-bold px-2 py-1 rounded ${c.badge}`}>{name}</span>
        <Stars score={data.score} />
      </div>

      <div>
        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Why</div>
        <p className="text-sm text-gray-700">{data.reason}</p>
      </div>

      <div>
        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Best for</div>
        <p className="text-sm text-gray-700">{data.bestFor}</p>
      </div>

      <div>
        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
          Estimated results at $10/day
        </div>
        <div className="space-y-1">
          {data.estimatedResultsAt10PerDay.reach && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Reach</span>
              <span className="font-medium text-gray-900">{data.estimatedResultsAt10PerDay.reach}</span>
            </div>
          )}
          {data.estimatedResultsAt10PerDay.impressions && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Impressions</span>
              <span className="font-medium text-gray-900">{data.estimatedResultsAt10PerDay.impressions}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Clicks</span>
            <span className="font-medium text-gray-900">{data.estimatedResultsAt10PerDay.clicks}</span>
          </div>
        </div>
      </div>

      <div>
        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
          Audience suggestion
        </div>
        <p className="text-sm text-gray-700">{data.audienceSuggestion}</p>
      </div>

      {'keywordsToTarget' in data && data.keywordsToTarget && data.keywordsToTarget.length > 0 && (
        <div>
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Keywords to target
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.keywordsToTarget.map((kw) => (
              <span key={kw} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {'keywordsToAvoid' in data && data.keywordsToAvoid && data.keywordsToAvoid.length > 0 && (
        <div>
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Keywords to avoid
          </div>
          <div className="flex flex-wrap gap-1.5">
            {data.keywordsToAvoid.map((kw) => (
              <span key={kw} className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function PlatformRecommendation({ recommendation }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <PlatformCard name="Meta Ads" data={recommendation.meta} color="blue" />
      <PlatformCard name="Google Ads" data={recommendation.google} color="green" />
    </div>
  )
}
