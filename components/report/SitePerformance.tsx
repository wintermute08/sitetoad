'use client'

import { GAData } from '@/types'

interface Props {
  gaData: GAData | null
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  if (m === 0) return `${s}s`
  return `${m}m ${s}s`
}

export function SitePerformance({ gaData }: Props) {
  if (!gaData) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
        <div className="text-4xl mb-3">📊</div>
        <h3 className="font-semibold text-gray-900 mb-2">No Analytics Data</h3>
        <p className="text-sm text-gray-500 mb-4">
          Connect Google Analytics to see real traffic data, device breakdown, and
          page performance.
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

  const metrics = [
    { label: 'Total Users', value: gaData.totalUsers.toLocaleString() },
    { label: 'Sessions', value: gaData.totalSessions.toLocaleString() },
    { label: 'Avg Duration', value: formatDuration(gaData.avgSessionDuration) },
    { label: 'Bounce Rate', value: `${gaData.bounceRate}%` },
  ]

  return (
    <div className="space-y-6">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-2xl font-bold text-gray-900">{m.value}</div>
            <div className="text-xs text-gray-500 mt-1">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Traffic Sources */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Traffic Sources</h4>
          <div className="space-y-3">
            {gaData.trafficSources.slice(0, 6).map((source) => (
              <div key={source.source}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700">{source.source}</span>
                  <span className="text-gray-500">{source.percentage}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${source.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Device Breakdown</h4>
          <div className="flex items-center justify-center mb-4">
            {/* CSS-only donut */}
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                {/* Desktop */}
                <circle
                  r="15.9"
                  cx="18"
                  cy="18"
                  fill="transparent"
                  stroke="#3b82f6"
                  strokeWidth="3.5"
                  strokeDasharray={`${gaData.deviceBreakdown.desktop} ${100 - gaData.deviceBreakdown.desktop}`}
                  strokeDashoffset="0"
                />
                {/* Mobile */}
                <circle
                  r="15.9"
                  cx="18"
                  cy="18"
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="3.5"
                  strokeDasharray={`${gaData.deviceBreakdown.mobile} ${100 - gaData.deviceBreakdown.mobile}`}
                  strokeDashoffset={`${-(gaData.deviceBreakdown.desktop)}`}
                />
                {/* Tablet */}
                <circle
                  r="15.9"
                  cx="18"
                  cy="18"
                  fill="transparent"
                  stroke="#f59e0b"
                  strokeWidth="3.5"
                  strokeDasharray={`${gaData.deviceBreakdown.tablet} ${100 - gaData.deviceBreakdown.tablet}`}
                  strokeDashoffset={`${-(gaData.deviceBreakdown.desktop + gaData.deviceBreakdown.mobile)}`}
                />
              </svg>
            </div>
          </div>
          <div className="space-y-2">
            {[
              { label: 'Desktop', value: gaData.deviceBreakdown.desktop, color: 'bg-blue-500' },
              { label: 'Mobile', value: gaData.deviceBreakdown.mobile, color: 'bg-emerald-500' },
              { label: 'Tablet', value: gaData.deviceBreakdown.tablet, color: 'bg-amber-500' },
            ].map((d) => (
              <div key={d.label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-sm ${d.color}`} />
                  <span className="text-gray-700">{d.label}</span>
                </div>
                <span className="font-medium text-gray-900">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Pages */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Top Pages</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-gray-500 font-medium pb-2">Page</th>
                <th className="text-right text-gray-500 font-medium pb-2">Views</th>
                <th className="text-right text-gray-500 font-medium pb-2">Avg Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {gaData.topPages.map((page) => (
                <tr key={page.path}>
                  <td className="py-2 text-gray-700 font-mono text-xs truncate max-w-xs">
                    {page.path}
                  </td>
                  <td className="py-2 text-right text-gray-900 font-medium">
                    {page.pageViews.toLocaleString()}
                  </td>
                  <td className="py-2 text-right text-gray-500">
                    {formatDuration(page.avgTimeOnPage)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
