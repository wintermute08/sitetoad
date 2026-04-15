'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface Props {
  user: {
    email: string
    googleConnected: boolean
    subscriptionStatus: string
    subscriptionTier: string | null
    stripeCustomerId: string | null
  }
  googleAuthUrl: string
}

export function SettingsClient({ user, googleAuthUrl }: Props) {
  const router = useRouter()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [isDisconnecting, setIsDisconnecting] = useState(false)
  const [isBillingLoading, setIsBillingLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSignOut() {
    setIsSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
  }

  async function handleDisconnectGoogle() {
    setIsDisconnecting(true)
    setError(null)
    try {
      const supabase = createClient()
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!authUser) throw new Error('Not authenticated')

      await supabase
        .from('users')
        .update({
          google_access_token: null,
          google_refresh_token: null,
          google_token_expiry: null,
        })
        .eq('id', authUser.id)

      router.refresh()
    } catch {
      setError('Failed to disconnect Google account')
    } finally {
      setIsDisconnecting(false)
    }
  }

  async function handleBillingPortal() {
    setIsBillingLoading(true)
    try {
      const response = await fetch('/api/stripe/portal', { method: 'POST' })
      if (!response.ok) throw new Error('Failed to open billing portal')
      const { url } = await response.json()
      window.location.href = url
    } catch {
      setError('Failed to open billing portal')
    } finally {
      setIsBillingLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-bold text-gray-900">SiteToad</a>
          <a href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
            ← Dashboard
          </a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Account */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Account</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-700">Email</div>
              <div className="text-sm text-gray-500">{user.email}</div>
            </div>
            <button
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              {isSigningOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </div>

        {/* Google Connection */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Google Analytics</h2>
          {user.googleConnected ? (
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm font-medium text-gray-700">Connected</span>
                </div>
                <p className="text-sm text-gray-500">
                  Google Analytics and Search Console access is active.
                </p>
              </div>
              <button
                onClick={handleDisconnectGoogle}
                disabled={isDisconnecting}
                className="px-4 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50 transition-colors"
              >
                {isDisconnecting ? 'Disconnecting...' : 'Disconnect'}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-gray-300 rounded-full" />
                  <span className="text-sm font-medium text-gray-700">Not connected</span>
                </div>
                <p className="text-sm text-gray-500">
                  Connect to enable real analytics data in your reports.
                </p>
              </div>
              <a
                href={googleAuthUrl}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Connect
              </a>
            </div>
          )}
        </div>

        {/* Subscription */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Subscription</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-gray-700 capitalize">
                  {user.subscriptionTier ?? 'Free'} Plan
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    user.subscriptionStatus === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {user.subscriptionStatus}
                </span>
              </div>
              {user.subscriptionStatus !== 'active' && (
                <p className="text-sm text-gray-500">
                  Upgrade to unlock unlimited analyses and full reports.
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {user.subscriptionStatus === 'active' && user.stripeCustomerId ? (
                <button
                  onClick={handleBillingPortal}
                  disabled={isBillingLoading}
                  className="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  {isBillingLoading ? 'Loading...' : 'Manage Billing'}
                </button>
              ) : (
                <a
                  href="/pricing"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Upgrade
                </a>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
