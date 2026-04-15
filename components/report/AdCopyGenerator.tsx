'use client'

import { useState } from 'react'
import { AdCopyVariations, MetaCopy, GoogleCopy } from '@/types'

interface Props {
  variations: AdCopyVariations
  onSelectCopy?: (copy: MetaCopy | GoogleCopy) => void
}

const META_LIMITS = {
  headline: 40,
  primaryText: 125,
}

const GOOGLE_LIMITS = {
  headline1: 30,
  headline2: 30,
  headline3: 30,
  description1: 90,
  description2: 90,
}

function CharCount({ value, limit }: { value: string; limit: number }) {
  const count = value.length
  const isOver = count > limit
  return (
    <span className={`text-xs ${isOver ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
      {count}/{limit}
    </span>
  )
}

function MetaCopyCard({
  copy: initialCopy,
  onSelect,
}: {
  copy: MetaCopy
  onSelect: (copy: MetaCopy) => void
}) {
  const [copy, setCopy] = useState(initialCopy)
  const [showWhy, setShowWhy] = useState(false)

  const update = (field: keyof MetaCopy, value: string) => {
    setCopy((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="border border-gray-200 rounded-xl p-5 space-y-4 bg-white hover:border-blue-200 transition-colors">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Headline
          </label>
          <CharCount value={copy.headline} limit={META_LIMITS.headline} />
        </div>
        <input
          type="text"
          value={copy.headline}
          onChange={(e) => update('headline', e.target.value)}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Primary Text
          </label>
          <CharCount value={copy.primaryText} limit={META_LIMITS.primaryText} />
        </div>
        <textarea
          value={copy.primaryText}
          onChange={(e) => update('primaryText', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">CTA</div>
          <select
            value={copy.cta}
            onChange={(e) => update('cta', e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {['LEARN_MORE', 'SHOP_NOW', 'SIGN_UP', 'GET_OFFER'].map((v) => (
              <option key={v} value={v}>{v.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => onSelect(copy)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Select this
        </button>
      </div>

      <button
        onClick={() => setShowWhy((p) => !p)}
        className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
      >
        <span>{showWhy ? '▼' : '▶'}</span> Why it works
      </button>
      {showWhy && (
        <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">{copy.whyItWorks}</p>
      )}
    </div>
  )
}

function GoogleCopyCard({
  copy: initialCopy,
  onSelect,
}: {
  copy: GoogleCopy
  onSelect: (copy: GoogleCopy) => void
}) {
  const [copy, setCopy] = useState(initialCopy)
  const [showWhy, setShowWhy] = useState(false)

  const update = (field: keyof GoogleCopy, value: string) => {
    setCopy((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="border border-gray-200 rounded-xl p-5 space-y-4 bg-white hover:border-green-200 transition-colors">
      {(['headline1', 'headline2', 'headline3'] as const).map((field, i) => (
        <div key={field}>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Headline {i + 1}
            </label>
            <CharCount value={copy[field]} limit={GOOGLE_LIMITS[field]} />
          </div>
          <input
            type="text"
            value={copy[field]}
            onChange={(e) => update(field, e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 font-medium"
          />
        </div>
      ))}

      {(['description1', 'description2'] as const).map((field, i) => (
        <div key={field}>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Description {i + 1}
            </label>
            <CharCount value={copy[field]} limit={GOOGLE_LIMITS[field]} />
          </div>
          <textarea
            value={copy[field]}
            onChange={(e) => update(field, e.target.value)}
            rows={2}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
          />
        </div>
      ))}

      <div className="flex justify-end">
        <button
          onClick={() => onSelect(copy)}
          className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
        >
          Select this
        </button>
      </div>

      <button
        onClick={() => setShowWhy((p) => !p)}
        className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
      >
        <span>{showWhy ? '▼' : '▶'}</span> Why it works
      </button>
      {showWhy && (
        <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">{copy.whyItWorks}</p>
      )}
    </div>
  )
}

export function AdCopyGenerator({ variations, onSelectCopy }: Props) {
  const [tab, setTab] = useState<'meta' | 'google'>('meta')

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {(['meta', 'google'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              tab === t
                ? 'bg-white shadow-sm text-gray-900'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t === 'meta' ? 'Meta Ads' : 'Google Ads'}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {tab === 'meta'
          ? variations.meta.map((copy) => (
              <MetaCopyCard
                key={copy.id}
                copy={copy}
                onSelect={(c) => onSelectCopy?.(c)}
              />
            ))
          : variations.google.map((copy) => (
              <GoogleCopyCard
                key={copy.id}
                copy={copy}
                onSelect={(c) => onSelectCopy?.(c)}
              />
            ))}
      </div>
    </div>
  )
}
