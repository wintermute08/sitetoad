import { createClient } from '@/lib/supabase/server'

const TIERS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Get started with one analysis',
    features: [
      '1 site analysis',
      'Basic AI insights',
      'Platform recommendation',
      'Advertising readiness score',
    ],
    missing: [
      'Full report (9 sections)',
      'Ad copy variations',
      'Budget simulations',
      'UTM link generator',
      'Search Console data',
      'Action plan',
    ],
    cta: 'Get Started',
    href: '/analyze',
    highlight: false,
    tier: null as null | 'starter' | 'pro',
  },
  {
    name: 'Starter',
    price: '$29',
    period: 'per month',
    description: 'Full reports for growing businesses',
    features: [
      '20 analyses per month',
      'Full 9-section reports',
      'Ad copy (3 Meta + 3 Google)',
      'Budget simulations',
      'UTM link generator',
      'Search Console integration',
      'Action plan',
      'Site alerts',
    ],
    missing: [],
    cta: 'Start Starter',
    href: '/api/stripe/checkout?tier=starter',
    highlight: true,
    tier: 'starter' as const,
  },
  {
    name: 'Pro',
    price: '$79',
    period: 'per month',
    description: 'For agencies and power users',
    features: [
      'Unlimited analyses',
      'Everything in Starter',
      'Multiple Google accounts',
      'Priority support',
      'Early access to features',
    ],
    missing: [],
    cta: 'Start Pro',
    href: '/api/stripe/checkout?tier=pro',
    highlight: false,
    tier: 'pro' as const,
  },
]

export default async function PricingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let currentTier: string | null = null
  if (user) {
    const { data: userData } = await supabase
      .from('users')
      .select('subscription_tier')
      .eq('id', user.id)
      .single()
    currentTier = userData?.subscription_tier ?? null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-bold text-gray-900">SiteToad</a>
          <div className="flex items-center gap-4">
            {user ? (
              <a href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">Dashboard</a>
            ) : (
              <a href="/login" className="text-sm text-gray-600 hover:text-gray-900">Sign In</a>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple, transparent pricing</h1>
          <p className="text-xl text-gray-500">
            Start free, upgrade when you need more.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`bg-white rounded-2xl border-2 p-8 flex flex-col ${
                tier.highlight ? 'border-blue-600 shadow-lg shadow-blue-100' : 'border-gray-200'
              } ${currentTier === tier.tier ? 'ring-2 ring-green-500 ring-offset-2' : ''}`}
            >
              {tier.highlight && (
                <div className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-3">
                  Most Popular
                </div>
              )}
              {currentTier === tier.tier && (
                <div className="text-xs font-bold text-green-600 uppercase tracking-wide mb-3">
                  Current Plan
                </div>
              )}

              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 mb-1">{tier.name}</h2>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold text-gray-900">{tier.price}</span>
                  <span className="text-gray-500 text-sm">/{tier.period}</span>
                </div>
                <p className="text-sm text-gray-500">{tier.description}</p>
              </div>

              <ul className="space-y-2 mb-6 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg className="w-4 h-4 text-green-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    {f}
                  </li>
                ))}
                {tier.missing.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-400">
                    <svg className="w-4 h-4 text-gray-300 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href={currentTier === tier.tier ? '/dashboard' : tier.href}
                className={`w-full py-3 px-4 rounded-xl font-semibold text-sm text-center transition-colors ${
                  currentTier === tier.tier
                    ? 'bg-green-100 text-green-700 cursor-default'
                    : tier.highlight
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {currentTier === tier.tier ? 'Current Plan' : tier.cta}
              </a>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          All plans include a 14-day money-back guarantee. Cancel anytime.
        </p>
      </main>
    </div>
  )
}
