'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

const STEPS = [
  { label: 'Crawling site', mono: '01' },
  { label: 'Reading analytics', mono: '02' },
  { label: 'Running AI analysis', mono: '03' },
  { label: 'Generating ad copy', mono: '04' },
  { label: 'Building report', mono: '05' },
]

export default function AnalyzePage() {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [error, setError] = useState<string | null>(null)

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setStepIndex(0)

    const stepInterval = setInterval(() => {
      setStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1))
    }, 5000)

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteUrl: url.startsWith('http') ? url : `https://${url}`,
          description: description || undefined,
        }),
      })

      clearInterval(stepInterval)

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error ?? 'Analysis failed')
      }

      const data = await response.json()
      router.push(`/report/${data.id}`)
    } catch (err: unknown) {
      clearInterval(stepInterval)
      setError(err instanceof Error ? err.message : 'Analysis failed. Please try again.')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header
        className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm"
        style={{ borderBottom: '1px solid #ebebeb' }}
      >
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <a href="/" className="text-sm font-semibold" style={{ letterSpacing: '-0.32px' }}>
            SiteToad
          </a>
          <a href="/login" className="text-[13px] font-medium" style={{ color: '#4d4d4d' }}>
            Sign In
          </a>
        </div>
      </header>

      <main className="max-w-[480px] mx-auto px-6 pt-20 pb-16">
        {!isLoading ? (
          <>
            <div className="mb-8">
              <h1
                className="text-[32px] font-semibold mb-2"
                style={{ letterSpacing: '-1.28px', color: '#171717' }}
              >
                Analyze your site
              </h1>
              <p className="text-[16px]" style={{ color: '#4d4d4d' }}>
                Enter a URL and get your complete ad strategy in under a minute.
              </p>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-4">
              <div>
                <label
                  className="block text-[13px] font-medium mb-1.5"
                  style={{ color: '#171717' }}
                >
                  Site URL
                </label>
                <input
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://yoursite.com"
                  className="w-full h-9 px-3 text-[14px] rounded-[6px] bg-white outline-none transition-shadow placeholder:text-[#808080]"
                  style={{
                    boxShadow: 'rgba(0,0,0,0.08) 0px 0px 0px 1px',
                    color: '#171717',
                  }}
                  onFocus={(e) => {
                    e.target.style.boxShadow = '0 0 0 2px hsla(212,100%,48%,1), rgba(0,0,0,0.08) 0px 0px 0px 1px'
                  }}
                  onBlur={(e) => {
                    e.target.style.boxShadow = 'rgba(0,0,0,0.08) 0px 0px 0px 1px'
                  }}
                />
              </div>

              <div>
                <label
                  className="block text-[13px] font-medium mb-1.5"
                  style={{ color: '#171717' }}
                >
                  Describe your site{' '}
                  <span className="font-normal" style={{ color: '#808080' }}>
                    (optional)
                  </span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. We sell handmade leather wallets to men who value quality..."
                  rows={3}
                  maxLength={1000}
                  className="w-full px-3 py-2 text-[14px] rounded-[6px] bg-white outline-none resize-none transition-shadow placeholder:text-[#808080]"
                  style={{
                    boxShadow: 'rgba(0,0,0,0.08) 0px 0px 0px 1px',
                    color: '#171717',
                  }}
                  onFocus={(e) => {
                    e.target.style.boxShadow = '0 0 0 2px hsla(212,100%,48%,1), rgba(0,0,0,0.08) 0px 0px 0px 1px'
                  }}
                  onBlur={(e) => {
                    e.target.style.boxShadow = 'rgba(0,0,0,0.08) 0px 0px 0px 1px'
                  }}
                />
                <p className="mt-1 text-[12px]" style={{ color: '#808080' }}>
                  Helps generate more targeted copy and audience profiles.
                </p>
              </div>

              {error && (
                <div
                  className="px-4 py-3 rounded-[6px] text-[13px]"
                  style={{ background: '#fff0f0', color: '#cc0000', boxShadow: 'rgba(204,0,0,0.15) 0px 0px 0px 1px' }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full h-9 px-4 rounded-[6px] text-[13px] font-medium bg-[#171717] text-white hover:bg-[#383838] transition-colors"
              >
                Analyze site →
              </button>

              <p className="text-center text-[12px]" style={{ color: '#808080' }}>
                Takes 20–60 seconds · Works on any public site
              </p>
            </form>

            <div
              className="mt-8 pt-6 text-center text-[13px]"
              style={{ borderTop: '1px solid #ebebeb', color: '#808080' }}
            >
              Want real analytics data?{' '}
              <a href="/" className="font-medium underline" style={{ color: '#0072f5' }}>
                Connect Google Analytics
              </a>
            </div>
          </>
        ) : (
          <div className="pt-8">
            <div className="mb-10">
              <h1
                className="text-[32px] font-semibold mb-2"
                style={{ letterSpacing: '-1.28px', color: '#171717' }}
              >
                Analyzing...
              </h1>
              <p className="text-[16px]" style={{ color: '#4d4d4d' }}>
                This usually takes 20–60 seconds.
              </p>
            </div>

            <div className="space-y-0" style={{ boxShadow: 'rgba(0,0,0,0.08) 0px 0px 0px 1px', borderRadius: '8px', overflow: 'hidden' }}>
              {STEPS.map((step, i) => {
                const isDone = i < stepIndex
                const isActive = i === stepIndex
                return (
                  <div
                    key={step.mono}
                    className="flex items-center gap-4 px-5 py-4 bg-white"
                    style={{
                      borderBottom: i < STEPS.length - 1 ? '1px solid #ebebeb' : undefined,
                      opacity: i > stepIndex ? 0.35 : 1,
                      transition: 'opacity 0.3s',
                    }}
                  >
                    <span
                      className="font-mono text-[11px] font-medium w-5 shrink-0"
                      style={{ color: '#808080' }}
                    >
                      {step.mono}
                    </span>
                    <span
                      className="text-[14px] font-medium flex-1"
                      style={{ color: isActive ? '#171717' : '#4d4d4d' }}
                    >
                      {step.label}
                    </span>
                    {isDone && (
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="none">
                        <path d="M3 8l3.5 3.5L13 4.5" stroke="#171717" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                    {isActive && (
                      <svg className="w-4 h-4 shrink-0 animate-spin" style={{ color: '#171717' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
