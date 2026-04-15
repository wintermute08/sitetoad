'use client'

import { BudgetSimulation as BudgetSimulationType, BudgetRow } from '@/types'

interface Props {
  simulation: BudgetSimulationType
}

function BudgetTable({
  rows,
  type,
  recommendedBudget = 10,
}: {
  rows: BudgetRow[]
  type: 'meta' | 'google'
  recommendedBudget?: number
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left text-gray-500 font-medium pb-2">Daily Budget</th>
            {type === 'meta' ? (
              <th className="text-right text-gray-500 font-medium pb-2">Reach</th>
            ) : (
              <th className="text-right text-gray-500 font-medium pb-2">Impressions</th>
            )}
            <th className="text-right text-gray-500 font-medium pb-2">Clicks</th>
            <th className="text-right text-gray-500 font-medium pb-2">Est. Conversions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rows.map((row) => (
            <tr
              key={row.budget}
              className={
                row.budget === recommendedBudget
                  ? 'bg-blue-50 rounded-lg'
                  : ''
              }
            >
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">${row.budget}/day</span>
                  {row.budget === recommendedBudget && (
                    <span className="text-xs bg-blue-600 text-white px-1.5 py-0.5 rounded font-medium">
                      Recommended
                    </span>
                  )}
                </div>
              </td>
              <td className="py-3 text-right text-gray-700">
                {type === 'meta' ? row.reach : row.impressions}
              </td>
              <td className="py-3 text-right text-gray-700">{row.clicks}</td>
              <td className="py-3 text-right font-medium text-gray-900">
                {row.estimatedConversions}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function BudgetSimulation({ simulation }: Props) {
  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
        <strong>Disclaimer:</strong> AI estimates based on industry averages. Actual results
        depend on your ad quality, targeting, and competition.
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Meta Ads Budget Scenarios</h4>
        <BudgetTable rows={simulation.meta} type="meta" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h4 className="font-semibold text-gray-900 mb-4">Google Ads Budget Scenarios</h4>
        <BudgetTable rows={simulation.google} type="google" />
      </div>
    </div>
  )
}
