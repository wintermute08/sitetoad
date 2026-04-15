import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { callGroq, parseGroqJSON } from '@/lib/groq/client'
import { META_COPY_PROMPT, GOOGLE_COPY_PROMPT } from '@/lib/groq/prompts'
import { checkRateLimit } from '@/lib/rate-limit'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { allowed, retryAfter } = checkRateLimit(`copy:${user.id}`, 20, 60 * 60 * 1000)
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } }
      )
    }

    const { reportId, platform, context } = await request.json()
    if (!reportId || !platform || !context) {
      return NextResponse.json({ error: 'Missing reportId, platform, or context' }, { status: 400 })
    }

    // Verify user owns this report
    const { data: report } = await supabase
      .from('reports')
      .select('id')
      .eq('id', reportId)
      .eq('user_id', user.id)
      .single()

    if (!report) return NextResponse.json({ error: 'Report not found' }, { status: 404 })

    const prompt = platform === 'meta' ? META_COPY_PROMPT : GOOGLE_COPY_PROMPT
    const raw = await callGroq(prompt, JSON.stringify(context))
    const copy = parseGroqJSON(raw)

    return NextResponse.json({ copy })
  } catch (err) {
    console.error('generate-copy error:', err)
    return NextResponse.json({ error: 'Failed to generate copy' }, { status: 500 })
  }
}
