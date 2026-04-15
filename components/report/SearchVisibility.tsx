'use client'

import { SearchConsoleData } from '@/types'

interface Props {
  data: SearchConsoleData | null
}

function PositionBadge({ position }: { position: number }) {
  let className = 'px-2 py-0.5 rounded text-xs font-medium '
  if (position <= 3) className += 'bg-green-100 text-green-700'
  else if (position <= 10) className += 'bg-yellow-100 text-yellow-700'
  else className += 'bg-gray-100 text-gray-600'
  return <span className={className}># {position}</span>
}

export function SearchVisibility({ data }: Props) {
  if (!data) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
        <div className="text-4xl mb-3">🔍</div>
        <h3 className="font-semibold text-gray-900 mb-2">No Search Console Data</h3>
        <p className="text-sm text-gray-500 mb-4">
          Connect Google Search Console to see keyword rankings, search visibility, and
          growth opportunities.
        </p>
        <a
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Connect Google Analytics
        </a>
      </div>
    )
  }

  const overviewCards = [
    { label: 'Impressions', value: data.totalImpressions.toLocaleString() },
    { label: 'Clicks', value: data.totalClicks.toLocaleString() },
    { label: 'Avg CTR', value: `${data.avgCTR}%` },
    { label: 'Avg Position', value: `#${data.avgPosition}` },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {overviewCards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-900">{c.value}</div>
            <div className="text-xs text-gray-500 mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Top Keywords */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Top Keywords</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-gray-500 font-medium pb-2">Query</th>
                <th className="text-right text-gray-500 font-medium pb-2">Clicks</th>
                <th className="text-right text-gray-500 font-medium pb-2">Impressions</th>
                <th className="text-right text-gray-500 font-medium pb-2">CTR</th>
                <th className="text-right text-gray-500 font-medium pb-2">Position</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.topKeywords.map((kw) => (
                <tr key={kw.query}>
                  <td className="py-2 text-gray-700 max-w-xs truncate">{kw.query}</td>
                  <td className="py-2 text-right text-gray-900">{kw.clicks}</td>
                  <td className="py-2 text-right text-gray-500">{kw.impressions.toLocaleString()}</td>
                  <td className="py-2 text-right text-gray-500">{kw.ctr}%</td>
                  <td className="py-2 text-right">
                    <PositionBadge position={kw.position} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Opportunity Keywords */}
      {data.opportunityKeywords.length > 0 && (
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">💡</span>
            <h4 className="font-semibold text-gray-900">Opportunity Keywords</h4>
            <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full font-medium">
              {data.opportunityKeywords.length} found
            </span>
          </div>
          <p className="text-sm text-amber-700 mb-4">
            These keywords rank between positions 4–20 with 100+ impressions.
            Small improvements here can significantly increase traffic.
          </p>
          <div className="space-y-2">
            {data.opportunityKeywords.map((kw) => (
              <div
                key={kw.query}
                className="flex items-center justify-between bg-white rounded-lg p-3 border border-amber-100"
              >
                <span className="text-sm font-medium text-gray-900">{kw.query}</span>
                <div className="flex items-center gap-3 text-sm text-gray-500">
                  <span>{kw.impressions.toLocaleString()} impressions</span>
                  <PositionBadge position={kw.position} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
