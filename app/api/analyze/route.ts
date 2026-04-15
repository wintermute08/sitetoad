import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { crawlSite } from '@/lib/crawler'
import { getGA4Data } from '@/lib/google/ga4'
import { getSearchConsoleData } from '@/lib/google/search-console'
import { callGroq, parseGroqJSON } from '@/lib/groq/client'
import {
  SITE_ANALYSIS_PROMPT,
  PLATFORM_RECOMMENDATION_PROMPT,
  AUDIENCE_PROFILE_PROMPT,
  BUDGET_SIMULATION_PROMPT,
  META_COPY_PROMPT,
  GOOGLE_COPY_PROMPT,
  ACTION_PLAN_PROMPT,
  SITE_ALERTS_PROMPT,
} from '@/lib/groq/prompts'
import { generateUTMLinks } from '@/lib/utm/generator'
import { createClient } from '@/lib/supabase/server'
import { refreshAccessToken, isTokenExpired, tokenExpiryFromSeconds } from '@/lib/google/auth'
import {
  AnalysisResult,
  SiteAnalysis,
  PlatformRecommendation,
  AudienceProfile,
  BudgetSimulation,
  MetaCopy,
  GoogleCopy,
  ActionPlan,
  SiteAlert,
  CrawlData,
  GAData,
  SearchConsoleData,
} from '@/types'

const schema = z.object({
  siteUrl: z.string().url('Must be a valid URL'),
  gaPropertyId: z.string().optional(),
  description: z.string().max(1000).optional(),
})

async function callGroqWithRetry<T>(systemPrompt: string, userContent: string): Promise<T> {
  try {
    const raw = await callGroq(systemPrompt, userContent)
    return parseGroqJSON<T>(raw)
  } catch {
    // Retry once
    const raw = await callGroq(systemPrompt, userContent)
    return parseGroqJSON<T>(raw)
  }
}

function buildContextString(
  crawlData: CrawlData,
  gaData: GAData | null,
  scData: SearchConsoleData | null,
  description?: string
): string {
  const parts: string[] = []

  parts.push(`SITE INFORMATION:
Title: ${crawlData.title}
Description: ${crawlData.description}
Product/Service: ${crawlData.productOrService}
Price Range: ${crawlData.priceRange ?? 'Not specified'}
Main Content: ${crawlData.mainContent.slice(0, 800)}
CTA Buttons: ${crawlData.ctaButtons.join(', ')}`)

  if (description) {
    parts.push(`USER DESCRIPTION: ${description}`)
  }

  if (gaData) {
    parts.push(`GOOGLE ANALYTICS DATA (last 30 days):
Total Users: ${gaData.totalUsers.toLocaleString()}
Total Sessions: ${gaData.totalSessions.toLocaleString()}
Avg Session Duration: ${gaData.avgSessionDuration}s
Bounce Rate: ${gaData.bounceRate}%
Top Traffic Sources: ${gaData.trafficSources.slice(0, 5).map((s) => `${s.source} (${s.percentage}%)`).join(', ')}
Device Split: Mobile ${gaData.deviceBreakdown.mobile}%, Desktop ${gaData.deviceBreakdown.desktop}%, Tablet ${gaData.deviceBreakdown.tablet}%
Top Countries: ${gaData.topCountries.slice(0, 5).map((c) => `${c.country} (${c.percentage}%)`).join(', ')}
Top Pages: ${gaData.topPages.slice(0, 5).map((p) => `${p.path} (${p.pageViews} views)`).join(', ')}`)
  }

  if (scData) {
    parts.push(`SEARCH CONSOLE DATA (last 30 days):
Total Impressions: ${scData.totalImpressions.toLocaleString()}
Total Clicks: ${scData.totalClicks.toLocaleString()}
Avg CTR: ${scData.avgCTR}%
Avg Position: ${scData.avgPosition}
Top Keywords: ${scData.topKeywords.slice(0, 10).map((k) => `"${k.query}" (pos ${k.position}, ${k.impressions} impressions)`).join(', ')}
Opportunity Keywords: ${scData.opportunityKeywords.slice(0, 5).map((k) => `"${k.query}" (pos ${k.position})`).join(', ')}`)
  }

  return parts.join('\n\n')
}

export async function POST(request: NextRequest) {
  const timeoutSignal = AbortSignal.timeout(30000)

  try {
    const body = await request.json()
    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      )
    }

    const { siteUrl, gaPropertyId, description } = parsed.data

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    // Rate limiting for free users
    if (user) {
      const { data: userData } = await supabase
        .from('users')
        .select('subscription_status')
        .eq('id', user.id)
        .single()

      const maxPerHour = userData?.subscription_status === 'active' ? 20 : 3
      const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString()
      const { count } = await supabase
        .from('analyses')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', hourAgo)

      if ((count ?? 0) >= maxPerHour) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again later.' },
          {
            status: 429,
            headers: { 'Retry-After': '3600' },
          }
        )
      }
    }

    // Step 1: Crawl site
    let crawlData: CrawlData
    try {
      crawlData = await crawlSite(siteUrl)
    } catch (err) {
      return NextResponse.json(
        { error: `Failed to crawl site: ${err instanceof Error ? err.message : 'Unknown error'}` },
        { status: 400 }
      )
    }

    // Step 2: Fetch GA4 data
    let gaData: GAData | null = null
    if (gaPropertyId && user) {
      try {
        const { data: userData } = await supabase
          .from('users')
          .select('google_access_token, google_refresh_token, google_token_expiry')
          .eq('id', user.id)
          .single()

        let accessToken = userData?.google_access_token
        if (accessToken && userData?.google_token_expiry && isTokenExpired(userData.google_token_expiry)) {
          if (userData.google_refresh_token) {
            const refreshed = await refreshAccessToken(userData.google_refresh_token)
            accessToken = refreshed.access_token
            await supabase
              .from('users')
              .update({
                google_access_token: accessToken,
                google_token_expiry: tokenExpiryFromSeconds(refreshed.expires_in),
              })
              .eq('id', user.id)
          }
        }

        if (accessToken) {
          gaData = await getGA4Data(accessToken, gaPropertyId, '30daysAgo')
        }
      } catch {
        // GA data is optional — continue without it
      }
    }

    // Step 3: Fetch Search Console data
    let scData: SearchConsoleData | null = null
    if (user) {
      try {
        const { data: userData } = await supabase
          .from('users')
          .select('google_access_token, google_refresh_token, google_token_expiry')
          .eq('id', user.id)
          .single()

        let accessToken = userData?.google_access_token
        if (accessToken && userData?.google_token_expiry && isTokenExpired(userData.google_token_expiry)) {
          if (userData.google_refresh_token) {
            const refreshed = await refreshAccessToken(userData.google_refresh_token)
            accessToken = refreshed.access_token
          }
        }

        if (accessToken) {
          scData = await getSearchConsoleData(accessToken, siteUrl, 30)
        }
      } catch {
        // Search Console data is optional — continue without it
      }
    }

    const context = buildContextString(crawlData, gaData, scData, description)

    // Step 4: Run all Groq prompts in parallel
    if (timeoutSignal.aborted) {
      return NextResponse.json({ error: 'Analysis timed out' }, { status: 408 })
    }

    const [
      siteAnalysis,
      platformRecommendation,
      audienceProfile,
      budgetSimulation,
      metaCopyVariations,
      googleCopyVariations,
      actionPlan,
      siteAlerts,
    ] = await Promise.all([
      callGroqWithRetry<SiteAnalysis>(SITE_ANALYSIS_PROMPT, context),
      callGroqWithRetry<PlatformRecommendation>(PLATFORM_RECOMMENDATION_PROMPT, context),
      callGroqWithRetry<AudienceProfile>(AUDIENCE_PROFILE_PROMPT, context),
      callGroqWithRetry<BudgetSimulation>(BUDGET_SIMULATION_PROMPT, context),
      callGroqWithRetry<MetaCopy[]>(META_COPY_PROMPT, context),
      callGroqWithRetry<GoogleCopy[]>(GOOGLE_COPY_PROMPT, context),
      callGroqWithRetry<ActionPlan>(ACTION_PLAN_PROMPT, context),
      callGroqWithRetry<SiteAlert[]>(SITE_ALERTS_PROMPT, context),
    ])

    // Step 5: Generate UTM links
    const metaIds = metaCopyVariations.map((c) => c.id)
    const googleIds = googleCopyVariations.map((c) => c.id)
    const campaignName = crawlData.title || new URL(siteUrl).hostname
    const utmLinks = generateUTMLinks(siteUrl, campaignName, metaIds, googleIds)

    const result: AnalysisResult = {
      siteAnalysis,
      platformRecommendation,
      audienceProfile,
      budgetSimulation,
      adCopyVariations: {
        meta: metaCopyVariations,
        google: googleCopyVariations,
      },
      utmLinks,
      actionPlan,
      siteAlerts,
    }

    // Step 6: Save to Supabase
    const { data: analysis, error: saveError } = await supabase
      .from('analyses')
      .insert({
        user_id: user?.id ?? null,
        site_url: siteUrl,
        ga_property_id: gaPropertyId ?? null,
        input_description: description ?? null,
        crawl_data: crawlData,
        ga_data: gaData,
        search_console_data: scData,
        result_json: result,
        utm_links: utmLinks,
      })
      .select('id')
      .single()

    if (saveError) {
      console.error('Failed to save analysis:', saveError)
      return NextResponse.json({ error: 'Failed to save analysis' }, { status: 500 })
    }

    return NextResponse.json({ id: analysis.id, result })
  } catch (err: unknown) {
    if (timeoutSignal.aborted) {
      return NextResponse.json({ error: 'Analysis timed out after 30 seconds' }, { status: 408 })
    }
    const message = err instanceof Error ? err.message : 'Analysis failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
