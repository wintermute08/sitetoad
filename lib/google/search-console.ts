import { SearchConsoleData, Keyword, SearchPage } from '@/types'

const SEARCH_CONSOLE_API = 'https://www.googleapis.com/webmasters/v3'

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

export async function getSearchConsoleData(
  accessToken: string,
  siteUrl: string,
  dateRange: 30 | 90 = 30
): Promise<SearchConsoleData | null> {
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(endDate.getDate() - dateRange)

  const formatDate = (d: Date) => d.toISOString().split('T')[0]

  try {
    // Fetch keyword data
    const keywordBody = {
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
      dimensions: ['query'],
      rowLimit: 50,
      startRow: 0,
    }

    const keywordResponse = await fetchWithAuth(
      `${SEARCH_CONSOLE_API}/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
      accessToken,
      { method: 'POST', body: JSON.stringify(keywordBody) }
    )

    if (keywordResponse.status === 403 || keywordResponse.status === 404) {
      // Site not verified in Search Console
      return null
    }

    if (!keywordResponse.ok) {
      return null
    }

    const keywordData = await keywordResponse.json()
    const keywordRows: Keyword[] = (keywordData.rows ?? []).map((row: {
      keys: string[]
      clicks: number
      impressions: number
      ctr: number
      position: number
    }) => ({
      query: row.keys[0],
      clicks: Math.round(row.clicks),
      impressions: Math.round(row.impressions),
      ctr: Math.round(row.ctr * 10000) / 100,
      position: Math.round(row.position * 10) / 10,
    }))

    const topKeywords = keywordRows.slice(0, 20)
    const opportunityKeywords = keywordRows.filter(
      (k) => k.position >= 4 && k.position <= 20 && k.impressions > 100
    )

    // Fetch page data
    const pageBody = {
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
      dimensions: ['page'],
      rowLimit: 20,
    }

    const pageResponse = await fetchWithAuth(
      `${SEARCH_CONSOLE_API}/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
      accessToken,
      { method: 'POST', body: JSON.stringify(pageBody) }
    )

    let topPages: SearchPage[] = []
    if (pageResponse.ok) {
      const pageData = await pageResponse.json()
      topPages = (pageData.rows ?? []).map((row: {
        keys: string[]
        clicks: number
        impressions: number
      }) => ({
        page: row.keys[0],
        clicks: Math.round(row.clicks),
        impressions: Math.round(row.impressions),
      }))
    }

    // Calculate totals
    const totalClicks = keywordRows.reduce((sum, k) => sum + k.clicks, 0)
    const totalImpressions = keywordRows.reduce((sum, k) => sum + k.impressions, 0)
    const avgCTR =
      totalImpressions > 0
        ? Math.round((totalClicks / totalImpressions) * 10000) / 100
        : 0
    const avgPosition =
      keywordRows.length > 0
        ? Math.round(
            (keywordRows.reduce((sum, k) => sum + k.position, 0) / keywordRows.length) * 10
          ) / 10
        : 0

    return {
      totalImpressions,
      totalClicks,
      avgCTR,
      avgPosition,
      topKeywords,
      opportunityKeywords,
      topPages,
    }
  } catch {
    return null
  }
}
