import * as cheerio from 'cheerio'
import { CrawlData } from '@/types'

const CRAWL_TIMEOUT_MS = 10000

function extractPriceRange(text: string): string | null {
  const priceRegex = /\$[\d,]+(?:\.\d{2})?(?:\s*[-–]\s*\$[\d,]+(?:\.\d{2})?)?/g
  const matches = text.match(priceRegex)
  if (!matches || matches.length === 0) return null
  const prices = matches.slice(0, 3)
  if (prices.length === 1) return prices[0]
  return `${prices[0]} – ${prices[prices.length - 1]}`
}

function inferProductOrService(
  title: string,
  description: string,
  headings: string[],
  bodyText: string
): string {
  const combined = [title, description, ...headings, bodyText.slice(0, 500)]
    .join(' ')
    .toLowerCase()

  if (
    combined.includes('shop') ||
    combined.includes('buy') ||
    combined.includes('product') ||
    combined.includes('cart') ||
    combined.includes('store')
  ) {
    return 'E-commerce / Online Store'
  }
  if (
    combined.includes('saas') ||
    combined.includes('software') ||
    combined.includes('app') ||
    combined.includes('platform') ||
    combined.includes('dashboard')
  ) {
    return 'Software / SaaS'
  }
  if (
    combined.includes('service') ||
    combined.includes('agency') ||
    combined.includes('consulting') ||
    combined.includes('freelance')
  ) {
    return 'Service Business'
  }
  if (combined.includes('blog') || combined.includes('article') || combined.includes('post')) {
    return 'Blog / Content Site'
  }
  return 'Business / Website'
}

export async function crawlSite(url: string): Promise<CrawlData> {
  let parsedUrl: URL
  try {
    parsedUrl = new URL(url)
  } catch {
    throw new Error(`Invalid URL: ${url}`)
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('URL must use http or https protocol')
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), CRAWL_TIMEOUT_MS)

  let html: string
  try {
    const response = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; SiteToad/1.0; +https://sitetoad.com/bot)',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    })

    if (!response.ok) {
      throw new Error(`Site returned status ${response.status}`)
    }

    html = await response.text()
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('Request timed out after 10 seconds')
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
  }

  const $ = cheerio.load(html)

  // Remove noise
  $('script, style, noscript, head, nav, footer, [aria-hidden="true"]').remove()

  const title = $('title').text().trim() || $('h1').first().text().trim() || ''
  const description =
    $('meta[name="description"]').attr('content')?.trim() ||
    $('meta[property="og:description"]').attr('content')?.trim() ||
    ''

  const headings: string[] = []
  $('h1, h2').each((_, el) => {
    const text = $(el).text().trim()
    if (text) headings.push(text)
  })

  const bodyText = $('body')
    .text()
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 2000)

  const ctaButtons: string[] = []
  $('button, a[href], input[type="submit"]').each((_, el) => {
    const text = $(el).text().trim()
    if (
      text &&
      text.length > 1 &&
      text.length < 60 &&
      /get|start|try|buy|sign|join|book|contact|learn|free|demo|claim|order|subscribe/i.test(
        text
      )
    ) {
      ctaButtons.push(text)
    }
  })

  const uniqueCTAs = [...new Set(ctaButtons)].slice(0, 8)

  const priceRange = extractPriceRange(bodyText + ' ' + html.slice(0, 5000))
  const productOrService = inferProductOrService(title, description, headings, bodyText)

  return {
    title,
    description,
    mainContent: bodyText,
    productOrService,
    priceRange,
    ctaButtons: uniqueCTAs,
    pageCount: 1,
  }
}
