import { UTMLink } from '@/types'

function sanitizeCampaignName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50)
}

export function generateUTMLink(params: {
  baseUrl: string
  platform: 'meta' | 'google'
  campaignName: string
  copyId: string
}): UTMLink {
  const { baseUrl, platform, campaignName, copyId } = params

  const utmParams = {
    utm_source: platform === 'meta' ? 'facebook' : 'google',
    utm_medium: platform === 'meta' ? 'paid_social' : 'cpc',
    utm_campaign: sanitizeCampaignName(campaignName),
    utm_content: copyId,
  }

  const url = new URL(baseUrl)
  Object.entries(utmParams).forEach(([key, value]) => {
    url.searchParams.set(key, value)
  })

  return {
    copyId,
    url: url.toString(),
    parameters: utmParams,
  }
}

export function generateUTMLinks(
  baseUrl: string,
  campaignName: string,
  metaCopyIds: string[],
  googleCopyIds: string[]
): { meta: UTMLink[]; google: UTMLink[] } {
  return {
    meta: metaCopyIds.map((id) =>
      generateUTMLink({ baseUrl, platform: 'meta', campaignName, copyId: id })
    ),
    google: googleCopyIds.map((id) =>
      generateUTMLink({ baseUrl, platform: 'google', campaignName, copyId: id })
    ),
  }
}
