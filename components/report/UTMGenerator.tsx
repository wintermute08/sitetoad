'use client'

import { useState } from 'react'
import { UTMLinks } from '@/types'

interface Props {
  utmLinks: UTMLinks
}

export function UTMGenerator({ utmLinks }: Props) {
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
  const [selectedTab, setSelectedTab] = useState<'meta' | 'google'>('meta')

  const links = selectedTab === 'meta' ? utmLinks.meta : utmLinks.google

  async function copyToClipboard(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      setTimeout(() => setCopiedUrl(null), 2000)
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea')
      el.value = url
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopiedUrl(url)
      setTimeout(() => setCopiedUrl(null), 2000)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        <strong>Instructions:</strong> Paste the UTM URL below as the destination URL in your
        Meta or Google ad. This enables accurate attribution tracking in your analytics.
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {(['meta', 'google'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setSelectedTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedTab === t
                ? 'bg-white shadow-sm text-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'meta' ? 'Meta Ads' : 'Google Ads'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {links.map((link) => (
          <div key={link.copyId} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700">
                Ad Variation: <code className="text-blue-600">{link.copyId}</code>
              </span>
              <button
                onClick={() => copyToClipboard(link.url)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  copiedUrl === link.url
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {copiedUrl === link.url ? (
                  <>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy URL
                  </>
                )}
              </button>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 font-mono text-xs text-gray-700 break-all mb-4">
              {link.url}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {Object.entries(link.parameters).map(([key, value]) => (
                <div key={key} className="flex items-start gap-2 text-xs">
                  <span className="text-gray-500 font-medium shrink-0">{key}:</span>
                  <span className="text-gray-700 break-all">{value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
