import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getGA4Properties, getGA4Data } from '@/lib/google/ga4'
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
    const action = searchParams.get('action')
    const propertyId = searchParams.get('propertyId')

    const accessToken = await getValidAccessToken(user.id, supabase)

    if (action === 'properties') {
      const properties = await getGA4Properties(accessToken)
      return NextResponse.json({ properties })
    }

    if (action === 'data') {
      if (!propertyId) {
        return NextResponse.json({ error: 'propertyId is required' }, { status: 400 })
      }

      const gaData = await getGA4Data(accessToken, propertyId, '30daysAgo')
      return NextResponse.json({ data: gaData })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'GA4 request failed'
    const status = message === 'Google account not connected' ? 403 : 500
    return NextResponse.json({ error: message }, { status })
  }
}
