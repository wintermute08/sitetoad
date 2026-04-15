import { generateGoogleAuthURL } from '@/lib/google/auth'

const VALUE_PROPS = [
  {
    step: '01',
    title: 'Connect',
    description: 'Link Google Analytics in one click. We pull your real traffic data — sessions, sources, countries, devices.',
    color: '#0a72ef',
  },
  {
    step: '02',
    title: 'Analyze',
    description: 'AI reads your site, your data, and your search visibility to understand exactly what you\'re selling and who\'s buying.',
    color: '#de1d8d',
  },
  {
    step: '03',
    title: 'Ship',
    description: 'Get ad copy, budget simulations, UTM links, and a 3-month action plan — ready to paste into Meta or Google Ads.',
    color: '#ff5b4f',
  },
]

const FEATURES = [
  'Site Performance Analysis',
  'Search Visibility Report',
  'AI Advertising Readiness Score',
  'Meta vs Google Recommendation',
  'Target Audience Profile',
  'Budget Simulations ($5–$20/day)',
  'Meta + Google Ad Copy (3 each)',
  'UTM Tracking Links',
  '3-Month Action Plan',
]

export default function LandingPage() {
  const googleAuthUrl = generateGoogleAuthURL()

  return (
    <div className="min-h-screen bg-white" style={{ color: '#171717' }}>
      {/* Nav */}
      <header
        className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm"
        style={{ borderBottom: '1px solid #ebebeb' }}
      >
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <span className="text-sm font-semibold tracking-tight" style={{ letterSpacing: '-0.32px' }}>
            SiteToad
          </span>
          <nav className="hidden sm:flex items-center gap-6">
            <a href="/pricing" className="text-sm font-medium" style={{ color: '#4d4d4d' }}>
              Pricing
            </a>
            <a href="/analyze" className="text-sm font-medium" style={{ color: '#4d4d4d' }}>
              Try Free
            </a>
            <a
              href="/login"
              className="h-8 px-3.5 inline-flex items-center text-[13px] font-medium rounded-[6px] bg-[#171717] text-white hover:bg-[#383838] transition-colors"
            >
              Sign In
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-[1200px] mx-auto px-6 pt-24 pb-20 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-8 px-3 py-1 rounded-full text-[12px] font-medium" style={{ background: '#ebf5ff', color: '#0068d6' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#0068d6]" />
          AI-powered · Powered by Groq llama3-70b
        </div>

        <h1
          className="text-[48px] sm:text-[64px] font-semibold leading-none mb-6 max-w-3xl mx-auto"
          style={{ letterSpacing: '-2.88px', color: '#171717' }}
        >
          Your complete ad strategy
          <br />
          in 60 seconds.
        </h1>

        <p
          className="text-[20px] font-normal leading-relaxed max-w-xl mx-auto mb-10"
          style={{ color: '#4d4d4d' }}
        >
          Connect Google Analytics and get a full paid advertising playbook — built from your real data, not generic advice.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={googleAuthUrl}
            className="inline-flex items-center gap-2.5 h-10 px-5 rounded-[6px] text-sm font-medium bg-[#171717] text-white hover:bg-[#383838] transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Connect Google Analytics
          </a>
          <a
            href="/analyze"
            className="inline-flex items-center gap-2 h-10 px-5 rounded-[6px] text-sm font-medium transition-colors hover:bg-[#fafafa]"
            style={{ boxShadow: 'rgb(235,235,235) 0px 0px 0px 1px', color: '#171717' }}
          >
            Enter URL manually
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>

        <p className="mt-5 text-[13px]" style={{ color: '#808080' }}>
          Free to start · No credit card required
        </p>
      </section>

      {/* Divider */}
      <div style={{ borderTop: '1px solid #171717' }} />

      {/* Workflow Steps */}
      <section className="max-w-[1200px] mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px" style={{ background: '#ebebeb' }}>
          {VALUE_PROPS.map((prop) => (
            <div key={prop.step} className="bg-white p-8">
              <div
                className="font-mono text-[12px] font-semibold uppercase tracking-widest mb-4"
                style={{ color: prop.color }}
              >
                {prop.step} — {prop.title}
              </div>
              <p className="text-[16px] font-normal leading-relaxed" style={{ color: '#4d4d4d' }}>
                {prop.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div style={{ borderTop: '1px solid #171717' }} />

      {/* What you get */}
      <section className="max-w-[1200px] mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          <div>
            <h2
              className="text-[40px] font-semibold leading-tight mb-4"
              style={{ letterSpacing: '-2.4px', color: '#171717' }}
            >
              Everything in
              <br />
              one report.
            </h2>
            <p className="text-[16px] leading-relaxed mb-8" style={{ color: '#4d4d4d' }}>
              One analysis generates a complete advertising playbook. No guessing, no generic frameworks — built from your actual data.
            </p>
            <a
              href="/analyze"
              className="inline-flex items-center gap-2 h-10 px-5 rounded-[6px] text-sm font-medium bg-[#171717] text-white hover:bg-[#383838] transition-colors"
            >
              Analyze your site
            </a>
          </div>

          <div className="space-y-0" style={{ boxShadow: 'rgba(0,0,0,0.08) 0px 0px 0px 1px', borderRadius: '8px', overflow: 'hidden' }}>
            {FEATURES.map((feature, i) => (
              <div
                key={feature}
                className="flex items-center gap-3 px-5 py-3.5 bg-white hover:bg-[#fafafa] transition-colors"
                style={{ borderBottom: i < FEATURES.length - 1 ? '1px solid #ebebeb' : undefined }}
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8l3.5 3.5L13 4.5" stroke="#171717" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="text-sm font-medium" style={{ color: '#171717' }}>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Divider */}
      <div style={{ borderTop: '1px solid #171717' }} />

      {/* CTA */}
      <section className="max-w-[1200px] mx-auto px-6 py-20 text-center">
        <h2
          className="text-[40px] font-semibold mb-4"
          style={{ letterSpacing: '-2.4px' }}
        >
          Ready in 60 seconds.
        </h2>
        <p className="text-[16px] mb-8 max-w-md mx-auto" style={{ color: '#4d4d4d' }}>
          Connect Google Analytics or enter any site URL to get started.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={googleAuthUrl}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-[6px] text-sm font-medium bg-[#171717] text-white hover:bg-[#383838] transition-colors"
          >
            Connect Google Analytics
          </a>
          <a
            href="/pricing"
            className="inline-flex items-center gap-2 h-10 px-5 rounded-[6px] text-sm font-medium hover:bg-[#fafafa] transition-colors"
            style={{ boxShadow: 'rgb(235,235,235) 0px 0px 0px 1px' }}
          >
            View pricing
          </a>
        </div>
      </section>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #ebebeb' }}>
        <div className="max-w-[1200px] mx-auto px-6 py-6 flex items-center justify-between">
          <span className="text-[13px]" style={{ color: '#808080' }}>© 2025 SiteToad</span>
          <div className="flex items-center gap-6">
            <a href="/pricing" className="text-[13px] hover:text-[#171717] transition-colors" style={{ color: '#808080' }}>Pricing</a>
            <a href="/login" className="text-[13px] hover:text-[#171717] transition-colors" style={{ color: '#808080' }}>Sign In</a>
          </div>
        </div>
      </div>
    </div>
  )
}
