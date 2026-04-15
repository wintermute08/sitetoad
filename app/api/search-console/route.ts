import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getSearchConsoleData } from '@/lib/google/search-console'
import { refreshAccessToken, isTokenExpired, tokenExpiryFromSeconds } from '@/lib/google/auth'

async function getValidAccessToken(userId: string, supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: userData, error } = await supabase
    .from('users')
    .select('google_access_token, google_refresh_token, google_token_expiry')
    .eq('id', userId)
    .single()

  if (error || !userData?.google_access_token) {
    throw new Error('Google account not connected')
  }

  if (userData.google_token_expiry && isTokenExpired(userData.google_token_expiry)) {
    if (!userData.google_refresh_token) {
      throw new Error('Token expired and no refresh token available')
    }

    const refreshed = await refreshAccessToken(userData.google_refresh_token)
    const newExpiry = tokenExpiryFromSeconds(refreshed.expires_in)

    await supabase
      .from('users')
      .update({
        google_access_token: refreshed.access_token,
        google_token_expiry: newExpiry,
      })
      .eq('id', userId)

    return refreshed.access_token
  }

  return userData.google_access_token
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const siteUrl = searchParams.get('siteUrl')

    if (!siteUrl) {
      return NextResponse.json({ error: 'siteUrl is required' }, { status: 400 })
    }

    const accessToken = await getValidAccessToken(user.id, supabase)
    const data = await getSearchConsoleData(accessToken, siteUrl, 30)

    return NextResponse.json({ data })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Search Console request failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
