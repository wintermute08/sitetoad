import { GAData, GA4Property, TrafficSource, PageData, CountryData } from '@/types'

const GA4_API_BASE = 'https://analyticsdata.googleapis.com/v1beta'
const GA4_ADMIN_BASE = 'https://analyticsadmin.googleapis.com/v1beta'

async function fetchWithAuth(
  url: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<Response> {
  return fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    },
  })
}

export async function getGA4Properties(accessToken: string): Promise<GA4Property[]> {
  const response = await fetchWithAuth(
    `${GA4_ADMIN_BASE}/accountSummaries`,
    accessToken
  )

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`GA4 Admin API error: ${response.status} ${text}`)
  }

  const data = await response.json()
  const properties: GA4Property[] = []

  for (const account of data.accountSummaries ?? []) {
    for (const prop of account.propertySummaries ?? []) {
      properties.push({
        id: prop.property.replace('properties/', ''),
        displayName: prop.displayName,
        websiteUrl: null,
      })
    }
  }

  return properties
}

type DateRange = '30daysAgo' | '90daysAgo'

export async function getGA4Data(
  accessToken: string,
  propertyId: string,
  dateRange: DateRange = '30daysAgo'
): Promise<GAData> {
  const body = {
    dateRanges: [{ startDate: dateRange, endDate: 'today' }],
    metrics: [
      { name: 'totalUsers' },
      { name: 'sessions' },
      { name: 'averageSessionDuration' },
      { name: 'bounceRate' },
      { name: 'screenPageViews' },
    ],
    dimensions: [
      { name: 'sessionDefaultChannelGrouping' },
    ],
    limit: 10,
  }

  const response = await fetchWithAuth(
    `${GA4_API_BASE}/properties/${propertyId}:runReport`,
    accessToken,
    { method: 'POST', body: JSON.stringify(body) }
  )

  if (response.status === 401) {
    throw new Error('UNAUTHORIZED')
  }

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`GA4 API error: ${response.status} ${text}`)
  }

  const data = await response.json()

  // Parse summary metrics from first row or totals
  const totals = data.totals?.[0]?.metricValues ?? []
  const totalUsers = parseInt(totals[0]?.value ?? '0', 10)
  const totalSessions = parseInt(totals[1]?.value ?? '0', 10)
  const avgSessionDuration = parseFloat(totals[2]?.value ?? '0')
  const bounceRate = parseFloat(totals[3]?.value ?? '0') * 100

  // Traffic sources from rows
  const trafficSources: TrafficSource[] = (data.rows ?? []).map((row: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }) => {
    const sessions = parseInt(row.metricValues[1]?.value ?? '0', 10)
    return {
      source: row.dimensionValues[0]?.value ?? 'Unknown',
      sessions,
      percentage: totalSessions > 0 ? Math.round((sessions / totalSessions) * 100) : 0,
    }
  })

  // Fetch top pages
  const topPages = await fetchTopPages(accessToken, propertyId, dateRange)

  // Fetch countries
  const topCountries = await fetchTopCountries(accessToken, propertyId, dateRange)

  // Fetch device breakdown
  const deviceBreakdown = await fetchDeviceBreakdown(accessToken, propertyId, dateRange)

  return {
    totalUsers,
    totalSessions,
    avgSessionDuration: Math.round(avgSessionDuration),
    bounceRate: Math.round(bounceRate * 10) / 10,
    trafficSources,
    topPages,
    topCountries,
    deviceBreakdown,
    monthOverMonthGrowth: null,
  }
}

async function fetchTopPages(
  accessToken: string,
  propertyId: string,
  dateRange: DateRange
): Promise<PageData[]> {
  const body = {
    dateRanges: [{ startDate: dateRange, endDate: 'today' }],
    metrics: [{ name: 'screenPageViews' }, { name: 'averageSessionDuration' }],
    dimensions: [{ name: 'pagePath' }],
    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
    limit: 10,
  }

  const response = await fetchWithAuth(
    `${GA4_API_BASE}/properties/${propertyId}:runReport`,
    accessToken,
    { method: 'POST', body: JSON.stringify(body) }
  )

  if (!response.ok) return []

  const data = await response.json()
  return (data.rows ?? []).map((row: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }) => ({
    path: row.dimensionValues[0]?.value ?? '/',
    pageViews: parseInt(row.metricValues[0]?.value ?? '0', 10),
    avgTimeOnPage: Math.round(parseFloat(row.metricValues[1]?.value ?? '0')),
  }))
}

async function fetchTopCountries(
  accessToken: string,
  propertyId: string,
  dateRange: DateRange
): Promise<CountryData[]> {
  const body = {
    dateRanges: [{ startDate: dateRange, endDate: 'today' }],
    metrics: [{ name: 'totalUsers' }],
    dimensions: [{ name: 'country' }],
    orderBys: [{ metric: { metricName: 'totalUsers' }, desc: true }],
    limit: 10,
  }

  const response = await fetchWithAuth(
    `${GA4_API_BASE}/properties/${propertyId}:runReport`,
    accessToken,
    { method: 'POST', body: JSON.stringify(body) }
  )

  if (!response.ok) return []

  const data = await response.json()
  const totalUsers = parseInt(data.totals?.[0]?.metricValues?.[0]?.value ?? '1', 10)

  return (data.rows ?? []).map((row: { dimensionValues: { value: string }[]; metricValues: { value: string }[] }) => {
    const users = parseInt(row.metricValues[0]?.value ?? '0', 10)
    return {
      country: row.dimensionValues[0]?.value ?? 'Unknown',
      users,
      percentage: Math.round((users / totalUsers) * 100),
    }
  })
}

async function fetchDeviceBreakdown(
  accessToken: string,
  propertyId: string,
  dateRange: DateRange
): Promise<{ mobile: number; desktop: number; tablet: number }> {
  const body = {
    dateRanges: [{ startDate: dateRange, endDate: 'today' }],
    metrics: [{ name: 'totalUsers' }],
    dimensions: [{ name: 'deviceCategory' }],
    limit: 10,
  }

  const response = await fetchWithAuth(
    `${GA4_API_BASE}/properties/${propertyId}:runReport`,
    accessToken,
    { method: 'POST', body: JSON.stringify(body) }
  )

  if (!response.ok) return { mobile: 0, desktop: 100, tablet: 0 }

  const data = await response.json()
  const totalUsers = parseInt(data.totals?.[0]?.metricValues?.[0]?.value ?? '1', 10)

  const breakdown = { mobile: 0, desktop: 0, tablet: 0 }
  for (const row of data.rows ?? []) {
    const device = (row.dimensionValues[0]?.value ?? '').toLowerCase()
    const users = parseInt(row.metricValues[0]?.value ?? '0', 10)
    const pct = Math.round((users / totalUsers) * 100)
    if (device === 'mobile') breakdown.mobile = pct
    else if (device === 'desktop') breakdown.desktop = pct
    else if (device === 'tablet') breakdown.tablet = pct
  }

  return breakdown
}
