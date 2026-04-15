import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { generateGoogleAuthURL } from '@/lib/google/auth'
import { SettingsClient } from './SettingsClient'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: userData } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  const googleAuthUrl = generateGoogleAuthURL()

  return (
    <SettingsClient
      user={{
        email: user.email ?? '',
        googleConnected: !!userData?.google_access_token,
        subscriptionStatus: userData?.subscription_status ?? 'free',
        subscriptionTier: userData?.subscription_tier ?? null,
        stripeCustomerId: userData?.stripe_customer_id ?? null,
      }}
      googleAuthUrl={googleAuthUrl}
    />
  )
}
