import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createCheckoutSession } from '@/lib/stripe/client'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(new URL('/login?redirect=/pricing', request.url))
    }

    const { searchParams } = new URL(request.url)
    const tier = searchParams.get('tier') as 'starter' | 'pro' | null

    if (!tier || !['starter', 'pro'].includes(tier)) {
      return NextResponse.redirect(new URL('/pricing', request.url))
    }

    const checkoutUrl = await createCheckoutSession({
      userId: user.id,
      tier,
      email: user.email!,
    })

    return NextResponse.redirect(checkoutUrl)
  } catch (err) {
    console.error('Stripe checkout error:', err)
    return NextResponse.redirect(
      new URL('/pricing?error=checkout_failed', request.url)
    )
  }
}
