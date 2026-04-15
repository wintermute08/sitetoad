import { NextRequest, NextResponse } from 'next/server'
import { exchangeCodeForTokens, tokenExpiryFromSeconds } from '@/lib/google/auth'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error) {
    return NextResponse.redirect(
      new URL(`/login?error=${encodeURIComponent(error)}`, request.url)
    )
  }

  if (!code) {
    return NextResponse.redirect(
      new URL('/login?error=no_code', request.url)
    )
  }

  try {
    const tokens = await exchangeCodeForTokens(code)
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(
        new URL('/login?error=not_authenticated', request.url)
      )
    }

    const expiry = tokenExpiryFromSeconds(tokens.expires_in)

    const { error: updateError } = await supabase
      .from('users')
      .upsert({
        id: user.id,
        email: user.email!,
        google_access_token: tokens.access_token,
        google_refresh_token: tokens.refresh_token,
        google_token_expiry: expiry,
      })
      .eq('id', user.id)

    if (updateError) {
      console.error('Failed to store Google tokens:', updateError)
      return NextResponse.redirect(
        new URL('/dashboard?error=token_store_failed', request.url)
      )
    }

    return NextResponse.redirect(new URL('/dashboard', request.url))
  } catch (err) {
    console.error('Google OAuth callback error:', err)
    return NextResponse.redirect(
      new URL('/login?error=oauth_failed', request.url)
    )
  }
}
