'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const ERROR_MESSAGES: Record<string, string> = {
  no_code: 'Google authorization was incomplete. Please try again.',
  not_authenticated: 'Please sign in first, then connect Google.',
  oauth_failed: 'Google authorization failed. Please try again.',
  token_store_failed: 'Failed to save Google connection. Please try again.',
}

export default function LoginPage() {
  const searchParams = useSearchParams()
  const errorParam = searchParams.get('error')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(
    errorParam ? (ERROR_MESSAGES[errorParam] ?? errorParam) : null
  )
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const supabase = createClient()

  const inputStyle = {
    boxShadow: 'rgba(0,0,0,0.08) 0px 0px 0px 1px',
    color: '#171717',
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setSuccessMessage(null)

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/dashboard` },
        })
        if (error) throw error
        setSuccessMessage('Check your email to confirm your account.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        window.location.href = '/dashboard'
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Nav */}
      <header style={{ borderBottom: '1px solid #ebebeb' }}>
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center">
          <a href="/" className="text-sm font-semibold" style={{ letterSpacing: '-0.32px', color: '#171717' }}>
            SiteToad
          </a>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[360px]">
          <div className="mb-7">
            <h1
              className="text-[24px] font-semibold mb-1"
              style={{ letterSpacing: '-0.96px', color: '#171717' }}
            >
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </h1>
            <p className="text-[14px]" style={{ color: '#4d4d4d' }}>
              {mode === 'signin'
                ? 'Welcome back to SiteToad.'
                : 'Start analyzing your site for free.'}
            </p>
          </div>

          {error && (
            <div
              className="mb-5 px-4 py-3 rounded-[6px] text-[13px]"
              style={{ background: '#fff0f0', color: '#cc0000', boxShadow: 'rgba(204,0,0,0.15) 0px 0px 0px 1px' }}
            >
              {error}
            </div>
          )}

          {successMessage && (
            <div
              className="mb-5 px-4 py-3 rounded-[6px] text-[13px]"
              style={{ background: '#f0fff4', color: '#006600', boxShadow: 'rgba(0,102,0,0.15) 0px 0px 0px 1px' }}
            >
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[13px] font-medium mb-1.5" style={{ color: '#171717' }}>
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-9 px-3 text-[14px] rounded-[6px] bg-white outline-none placeholder:text-[#808080] transition-shadow"
                style={inputStyle}
                onFocus={(e) => { e.target.style.boxShadow = '0 0 0 2px hsla(212,100%,48%,1)' }}
                onBlur={(e) => { e.target.style.boxShadow = 'rgba(0,0,0,0.08) 0px 0px 0px 1px' }}
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium mb-1.5" style={{ color: '#171717' }}>
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-9 px-3 text-[14px] rounded-[6px] bg-white outline-none placeholder:text-[#808080] transition-shadow"
                style={inputStyle}
                onFocus={(e) => { e.target.style.boxShadow = '0 0 0 2px hsla(212,100%,48%,1)' }}
                onBlur={(e) => { e.target.style.boxShadow = 'rgba(0,0,0,0.08) 0px 0px 0px 1px' }}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-9 px-4 rounded-[6px] text-[13px] font-medium bg-[#171717] text-white hover:bg-[#383838] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading
                ? 'Please wait...'
                : mode === 'signin'
                ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>

          <div className="mt-5 pt-5 text-center text-[13px]" style={{ borderTop: '1px solid #ebebeb', color: '#4d4d4d' }}>
            {mode === 'signin' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  onClick={() => setMode('signup')}
                  className="font-medium underline"
                  style={{ color: '#0072f5' }}
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => setMode('signin')}
                  className="font-medium underline"
                  style={{ color: '#0072f5' }}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
