import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { generateGoogleAuthURL } from '@/lib/google/auth'
import { Analysis } from '@/types'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [
    { data: userData },
    { data: analyses },
  ] = await Promise.all([
    supabase.from('users').select('*').eq('id', user.id).single(),
    supabase
      .from('analyses')
      .select('id, site_url, created_at, ga_property_id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ])

  const isGoogleConnected = !!userData?.google_access_token
  const googleAuthUrl = generateGoogleAuthURL()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-bold text-gray-900">SiteToad</a>
          <div className="flex items-center gap-4">
            <a href="/settings" className="text-sm text-gray-600 hover:text-gray-900">Settings</a>
            <a href="/pricing" className="text-sm text-gray-600 hover:text-gray-900">Upgrade</a>
            <span className="text-sm text-gray-400">{user.email}</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Status Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Plan</div>
            <div className="font-semibold text-gray-900 capitalize">
              {userData?.subscription_tier ?? 'Free'}
            </div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Analyses</div>
            <div className="font-semibold text-gray-900">{analyses?.length ?? 0}</div>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Google Analytics</div>
            <div className={`font-semibold ${isGoogleConnected ? 'text-green-600' : 'text-gray-400'}`}>
              {isGoogleConnected ? '✓ Connected' : 'Not connected'}
            </div>
          </div>
        </div>

        {/* Google Connect CTA */}
        {!isGoogleConnected && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Connect Google Analytics</h3>
              <p className="text-sm text-gray-600">
                Get real traffic data and Search Console insights in your reports.
              </p>
            </div>
            <a
              href={googleAuthUrl}
              className="shrink-0 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Connect
            </a>
          </div>
        )}

        {/* New Analysis */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Your Reports</h2>
          <a
            href="/analyze"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            + New Analysis
          </a>
        </div>

        {/* Analyses List */}
        {!analyses || analyses.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="text-4xl mb-3">📊</div>
            <h3 className="font-semibold text-gray-900 mb-2">No analyses yet</h3>
            <p className="text-sm text-gray-500 mb-6">
              Enter a site URL to get your first complete ad strategy report.
            </p>
            <a
              href="/analyze"
              className="inline-block px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Analyze a site
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {(analyses as Analysis[]).map((analysis) => (
              <div
                key={analysis.id}
                className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="font-medium text-gray-900 truncate">{analysis.site_url}</div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {formatDate(analysis.created_at)}
                    {analysis.ga_property_id && (
                      <span className="ml-2 bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-xs">
                        With GA
                      </span>
                    )}
                  </div>
                </div>
                <a
                  href={`/report/${analysis.id}`}
                  className="shrink-0 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
                >
                  View Report
                </a>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
