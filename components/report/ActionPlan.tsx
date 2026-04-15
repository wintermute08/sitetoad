'use client'

import { ActionPlan as ActionPlanType, ActionItem } from '@/types'

interface Props {
  plan: ActionPlanType
}

const PLATFORM_BADGES: Record<string, { label: string; className: string }> = {
  META: { label: 'Meta', className: 'bg-blue-100 text-blue-700' },
  GOOGLE: { label: 'Google', className: 'bg-green-100 text-green-700' },
  BOTH: { label: 'Both', className: 'bg-purple-100 text-purple-700' },
  SITE: { label: 'Site', className: 'bg-gray-100 text-gray-700' },
}

function ActionItems({ items }: { items: ActionItem[] }) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const badge = PLATFORM_BADGES[item.platform] ?? PLATFORM_BADGES.SITE
        return (
          <div key={i} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-200">
            <div className="w-6 h-6 bg-blue-600 text-white rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
              {i + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="text-sm font-medium text-gray-900">{item.action}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${badge.className}`}>
                  {badge.label}
                </span>
              </div>
              <p className="text-xs text-gray-500">{item.reason}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function ActionPlan({ plan }: Props) {
  const phases = [
    { label: 'This Week', items: plan.thisWeek, color: 'border-blue-400', icon: '🚀' },
    { label: 'This Month', items: plan.thisMonth, color: 'border-yellow-400', icon: '📅' },
    { label: 'Next 3 Months', items: plan.threeMonths, color: 'border-green-400', icon: '🎯' },
  ]

  return (
    <div className="space-y-8">
      {phases.map((phase) => (
        <div key={phase.label} className={`border-l-4 ${phase.color} pl-6`}>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl">{phase.icon}</span>
            <h4 className="font-semibold text-gray-900">{phase.label}</h4>
            <span className="text-xs text-gray-400">
              {phase.items.length} action{phase.items.length !== 1 ? 's' : ''}
            </span>
          </div>
          <ActionItems items={phase.items} />
        </div>
      ))}
    </div>
  )
}
