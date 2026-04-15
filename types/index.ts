export type SubscriptionTier = 'free' | 'starter' | 'pro'
export type SubscriptionStatus = 'free' | 'active' | 'cancelled'
export type Platform = 'META' | 'GOOGLE'
export type CampaignStatus = 'draft' | 'active' | 'paused'

export interface User {
  id: string
  email: string
  google_access_token: string | null
  google_refresh_token: string | null
  google_token_expiry: string | null
  subscription_status: SubscriptionStatus
  subscription_tier: SubscriptionTier | null
  stripe_customer_id: string | null
  created_at: string
}

export interface GAData {
  totalUsers: number
  totalSessions: number
  avgSessionDuration: number
  bounceRate: number
  trafficSources: TrafficSource[]
  topPages: PageData[]
  topCountries: CountryData[]
  deviceBreakdown: DeviceData
  monthOverMonthGrowth: number | null
}

export interface TrafficSource {
  source: string
  percentage: number
  sessions: number
}

export interface PageData {
  path: string
  pageViews: number
  avgTimeOnPage: number
}

export interface CountryData {
  country: string
  users: number
  percentage: number
}

export interface DeviceData {
  mobile: number
  desktop: number
  tablet: number
}

export interface SearchConsoleData {
  totalImpressions: number
  totalClicks: number
  avgCTR: number
  avgPosition: number
  topKeywords: Keyword[]
  opportunityKeywords: Keyword[]
  topPages: SearchPage[]
}

export interface Keyword {
  query: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export interface SearchPage {
  page: string
  clicks: number
  impressions: number
}

export interface CrawlData {
  title: string
  description: string
  mainContent: string
  productOrService: string
  priceRange: string | null
  ctaButtons: string[]
  pageCount: number
}

export interface AnalysisResult {
  siteAnalysis: SiteAnalysis
  platformRecommendation: PlatformRecommendation
  audienceProfile: AudienceProfile
  budgetSimulation: BudgetSimulation
  adCopyVariations: AdCopyVariations
  utmLinks: UTMLinks
  actionPlan: ActionPlan
  siteAlerts: SiteAlert[]
}

export interface SiteAnalysis {
  whatItDoes: string
  targetAudienceInference: string
  strengths: string[]
  weaknesses: string[]
  advertisingReadinessScore: number
  advertisingReadinessReason: string
  keyInsight: string
}

export interface PlatformRecommendation {
  meta: PlatformScore
  google: PlatformScore
}

export interface PlatformScore {
  score: number
  reason: string
  bestFor: string
  estimatedResultsAt10PerDay: {
    reach?: string
    impressions?: string
    clicks: string
  }
  audienceSuggestion: string
  keywordsToTarget?: string[]
  keywordsToAvoid?: string[]
}

export interface AudienceProfile {
  ageRange: string
  topLocations: string[]
  deviceRecommendation: string
  bestTimeToRun: string
  interests: string[]
  behaviors: string[]
}

export interface BudgetSimulation {
  meta: BudgetRow[]
  google: BudgetRow[]
}

export interface BudgetRow {
  budget: number
  reach?: string
  impressions?: string
  clicks: string
  estimatedConversions: string
}

export interface AdCopyVariations {
  meta: MetaCopy[]
  google: GoogleCopy[]
}

export interface MetaCopy {
  id: string
  headline: string
  primaryText: string
  cta: 'LEARN_MORE' | 'SHOP_NOW' | 'SIGN_UP' | 'GET_OFFER'
  whyItWorks: string
}

export interface GoogleCopy {
  id: string
  headline1: string
  headline2: string
  headline3: string
  description1: string
  description2: string
  whyItWorks: string
}

export interface UTMLinks {
  meta: UTMLink[]
  google: UTMLink[]
}

export interface UTMLink {
  copyId: string
  url: string
  parameters: {
    utm_source: string
    utm_medium: string
    utm_campaign: string
    utm_content: string
  }
}

export interface ActionPlan {
  thisWeek: ActionItem[]
  thisMonth: ActionItem[]
  threeMonths: ActionItem[]
}

export interface ActionItem {
  action: string
  reason: string
  platform: Platform | 'BOTH' | 'SITE'
}

export interface SiteAlert {
  type: 'error' | 'warning' | 'info'
  title: string
  description: string
  impact: string
}

export interface Analysis {
  id: string
  user_id: string | null
  site_url: string
  ga_property_id: string | null
  input_description: string | null
  crawl_data: CrawlData | null
  ga_data: GAData | null
  search_console_data: SearchConsoleData | null
  result_json: AnalysisResult | null
  utm_links: UTMLinks | null
  created_at: string
}

export interface GA4Property {
  id: string
  displayName: string
  websiteUrl: string | null
}

export interface Campaign {
  id: string
  user_id: string
  analysis_id: string | null
  name: string
  platform: Platform
  status: CampaignStatus
  objective: string | null
  audience_json: AudienceProfile | null
  budget_daily: number | null
  copy_variations: AdCopyVariations | null
  selected_copy: MetaCopy | GoogleCopy | null
  utm_link: string | null
  performance_data: Record<string, unknown> | null
  created_at: string
}
