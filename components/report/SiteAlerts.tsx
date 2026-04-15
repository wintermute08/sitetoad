'use client'

import { SiteAlert } from '@/types'

interface Props {
  alerts: SiteAlert[]
}

const ALERT_STYLES: Record<SiteAlert['type'], { border: string; bg: string; icon: string; iconClass: string }> = {
  error: {
    border: 'border-red-200',
    bg: 'bg-red-50',
    icon: '⛔',
    iconClass: 'text-red-500',
  },
  warning: {
    border: 'border-amber-200',
    bg: 'bg-amber-50',
    icon: '⚠️',
    iconClass: 'text-amber-500',
  },
  info: {
    border: 'border-blue-200',
    bg: 'bg-blue-50',
    icon: 'ℹ️',
    iconClass: 'text-blue-500',
  },
}

export function SiteAlerts({ alerts }: Props) {
  if (!alerts || alerts.length === 0) return null

  return (
    <div className="space-y-4">
      {alerts.map((alert, i) => {
        const style = ALERT_STYLES[alert.type]
        return (
          <div key={i} className={`rounded-xl border ${style.border} ${style.bg} p-5`}>
            <div className="flex items-start gap-3">
              <span className="text-xl shrink-0">{style.icon}</span>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">{alert.title}</h4>
                <p className="text-sm text-gray-600 mb-3">{alert.description}</p>
                <div className="flex items-start gap-2">
                  <span className="text-xs font-medium text-gray-500 shrink-0 mt-0.5">Ad Impact:</span>
                  <p className="text-xs text-gray-600">{alert.impact}</p>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
