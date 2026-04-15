import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { crawlSite } from '@/lib/crawler'

const schema = z.object({
  url: z.string().url('Must be a valid URL'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = schema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      )
    }

    const crawlData = await crawlSite(parsed.data.url)
    return NextResponse.json(crawlData)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to crawl site'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
