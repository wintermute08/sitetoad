'use client'

import { useState } from 'react'
import { Analysis, MetaCopy, GoogleCopy } from '@/types'
import { SitePerformance } from '@/components/report/SitePerformance'
import { SearchVisibility } from '@/components/report/SearchVisibility'
import { AIAnalysis } from '@/components/report/AIAnalysis'
import { PlatformRecommendation } from '@/components/report/PlatformRecommendation'
import { AudienceProfile } from '@/components/report/AudienceProfile'
import { BudgetSimulation } from '@/components/report/BudgetSimulation'
import { AdCopyGenerator } from '@/components/report/AdCopyGenerator'
import { UTMGenerator } from '@/components/report/UTMGenerator'
import { ActionPlan } from '@/components/report/ActionPlan'
import { SiteAlerts } from '@/components/report/SiteAlerts'

interface Props {
  analysis: Analysis
  isAuthenticated: boolean
}

function SectionHeader({ title, number }: { title: string; number: number }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-8 h-8 bg-blue-600 text-white rounded-full text-sm font-bold flex items-center justify-center shrink-0">
        {number}
      </div>
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
    </div>
  )
}

function BlurOverlay() {
  return (
    <div className="absolute inset-0 flex items-center justify-center z-10 bg-white/60 backdrop-blur-sm rounded-xl">
      <div className="text-center p-8 max-w-sm">
        <div className="text-4xl mb-3">🔒</div>
        <h3 className="font-bold text-gray-900 text-lg mb-2">Sign up to see the full report</h3>
        <p className="text-sm text-gray-500 mb-6">
          Create a free account to unlock all 9 sections including ad copy, budget
          simulations, and your complete action plan.
        </p>
        <a
          href="/login"
          className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-colors"
        >
          Create Free Account
        </a>
        <p className="mt-3 text-xs text-gray-400">No credit card required</p>
      </div>
    </div>
  )
}

export function ReportClient({ analysis, isAuthenticated }: Props) {
  const [selectedCopy, setSelectedCopy] = useState<MetaCopy | GoogleCopy | null>(null)
  const result = analysis.result_json

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Report data is unavailable.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div>
            <a href="/" className="text-lg font-bold text-gray-900">SiteToad</a>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-400">Report for</span>
              <span className="text-xs font-medium text-gray-600 truncate max-w-48">
                {analysis.site_url}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {!isAuthenticated && (
              <a
                href="/login"
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sign Up Free
              </a>
            )}
            {isAuthenticated && (
              <a
                href="/dashboard"
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Dashboard
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Site Alerts at top if errors exist */}
        {result.siteAlerts && result.siteAlerts.filter(a => a.type === 'error').length > 0 && (
          <div>
            <SiteAlerts alerts={result.siteAlerts.filter(a => a.type === 'error')} />
          </div>
        )}

        {/* Section 1: Site Performance */}
        <section id="performance">
          <SectionHeader title="Site Performance" number={1} />
          <SitePerformance gaData={analysis.ga_data} />
        </section>

        {/* Section 2: Search Visibility */}
        <section id="search">
          <SectionHeader title="Search Visibility" number={2} />
          {!isAuthenticated ? (
            <div className="relative">
              <div className="pointer-events-none opacity-50">
                <SearchVisibility data={null} />
              </div>
              <BlurOverlay />
            </div>
          ) : (
            <SearchVisibility data={analysis.search_console_data} />
          )}
        </section>

        {/* Section 3: AI Analysis */}
        <section id="analysis">
          <SectionHeader title="AI Site Analysis" number={3} />
          {!isAuthenticated ? (
            <div className="relative">
              {/* Show partial for free users */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-5xl font-bold text-gray-900">
                    {result.siteAnalysis.advertisingReadinessScore}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Advertising Readiness Score</div>
                    <div className="text-sm text-gray-500">out of 100</div>
                  </div>
                </div>
              </div>
              <div className="relative mt-4">
                <div className="pointer-events-none opacity-30 blur-sm">
                  <AIAnalysis analysis={result.siteAnalysis} />
                </div>
                <BlurOverlay />
              </div>
            </div>
          ) : (
            <AIAnalysis analysis={result.siteAnalysis} />
          )}
        </section>

        {/* Section 4: Platform Recommendation */}
        <section id="platforms">
          <SectionHeader title="Platform Recommendation" number={4} />
          {!isAuthenticated ? (
            <div className="relative">
              {/* Show scores only */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {['Meta Ads', 'Google Ads'].map((platform, i) => {
                  const data = i === 0 ? result.platformRecommendation.meta : result.platformRecommendation.google
                  return (
                    <div key={platform} className="bg-white rounded-xl border border-gray-200 p-6">
                      <div className="text-xs font-bold text-gray-500 mb-2">{platform}</div>
                      <div className="text-4xl font-bold text-gray-900">{data.score}/5</div>
                      <div className="mt-4 h-20 bg-gray-50 rounded blur-sm" />
                    </div>
                  )
                })}
              </div>
              <div className="relative mt-4">
                <div className="pointer-events-none opacity-0 h-0 overflow-hidden">
                  <PlatformRecommendation recommendation={result.platformRecommendation} />
                </div>
                <BlurOverlay />
              </div>
            </div>
          ) : (
            <PlatformRecommendation recommendation={result.platformRecommendation} />
          )}
        </section>

        {/* Gated sections — require auth */}
        {!isAuthenticated && (
          <div className="relative rounded-2xl overflow-hidden">
            <div className="pointer-events-none blur-sm opacity-30 space-y-12">
              <section>
                <SectionHeader title="Audience Profile" number={5} />
                <AudienceProfile profile={result.audienceProfile} />
              </section>
              <section>
                <SectionHeader title="Budget Simulation" number={6} />
                <BudgetSimulation simulation={result.budgetSimulation} />
              </section>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <BlurOverlay />
            </div>
          </div>
        )}

        {isAuthenticated && (
          <>
            <section id="audience">
              <SectionHeader title="Audience Profile" number={5} />
              <AudienceProfile profile={result.audienceProfile} />
            </section>

            <section id="budget">
              <SectionHeader title="Budget Simulation" number={6} />
              <BudgetSimulation simulation={result.budgetSimulation} />
            </section>

            <section id="copy">
              <SectionHeader title="Ad Copy Generator" number={7} />
              <AdCopyGenerator
                variations={result.adCopyVariations}
                onSelectCopy={setSelectedCopy}
              />
              {selectedCopy && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                  Copy variation selected. See UTM links below.
                </div>
              )}
            </section>

            <section id="utm">
              <SectionHeader title="UTM Tracking Links" number={8} />
              <UTMGenerator utmLinks={result.utmLinks} />
            </section>

            <section id="action">
              <SectionHeader title="Action Plan" number={9} />
              <ActionPlan plan={result.actionPlan} />
            </section>

            {result.siteAlerts && result.siteAlerts.filter(a => a.type !== 'error').length > 0 && (
              <section id="alerts">
                <SectionHeader title="Site Alerts" number={10} />
                <SiteAlerts alerts={result.siteAlerts.filter(a => a.type !== 'error')} />
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}
