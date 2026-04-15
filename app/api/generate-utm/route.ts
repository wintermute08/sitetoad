import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateUTMLinks } from '@/lib/utm/generator'
import { checkRateLimit } from '@/lib/rate-limit'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { allowed, retryAfter } = checkRateLimit(`utm:${user.id}`, 60, 60 * 60 * 1000)
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } }
      )
    }

    const { reportId, baseUrl, campaignName, metaCopyIds, googleCopyIds } = await request.json()
    if (!reportId || !baseUrl || !campaignName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const { data: report } = await supabase
      .from('reports')
      .select('id')
      .eq('id', reportId)
      .eq('user_id', user.id)
      .single()

    if (!report) return NextResponse.json({ error: 'Report not found' }, { status: 404 })

    const links = generateUTMLinks(
      baseUrl,
      campaignName,
      metaCopyIds ?? [],
      googleCopyIds ?? []
    )

    return NextResponse.json({ links })
  } catch (err) {
    console.error('generate-utm error:', err)
    return NextResponse.json({ error: 'Failed to generate UTM links' }, { status: 500 })
  }
}
