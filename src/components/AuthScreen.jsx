import { useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react'
import BrandMark from './BrandMark'
import { getEmailRedirectUrl, isSupabaseConfigured, supabase } from '../lib/supabase'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const FEATURES = [
  'Plan campaigns, channels and owners in one brief',
  'See launches and task deadlines on a shared calendar',
  'Compare planned budget with actual spend as you go',
]

const INPUT_CLASS =
  'h-12 w-full rounded-xl border border-line bg-surface px-3.5 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-muted transition-colors focus:border-cobalt'

function authErrorMessage(error, mode) {
  const code = error?.code ?? ''
  const message = error?.message ?? ''

  if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return 'That email and password combination does not match an account.'
  }
  if (code === 'email_not_confirmed' || /email not confirmed/i.test(message)) {
    return 'Confirm your email address first. Check your inbox for the link.'
  }
  if (code === 'over_email_send_rate_limit') {
    return 'Email sending is paused after too many requests. Please try again a little later.'
  }
  if (code === 'over_request_rate_limit' || /rate limit/i.test(message)) {
    return 'Too many attempts in a row. Wait a minute, then try again.'
  }
  if (code === 'weak_password') {
    return 'Choose a stronger password — at least 8 characters.'
  }
  if (code === 'email_address_invalid' || code === 'validation_failed') {
    return 'Enter a valid email address.'
  }
  if (code === 'user_already_exists' || code === 'email_exists') {
    return 'An account with that email already exists. Sign in instead.'
  }
  if (code === 'signup_disabled') {
    return 'New account sign-ups are turned off right now.'
  }

  if (mode === 'signin') {
    return 'We could not sign you in. Try again in a moment.'
  }
  return 'We could not create your account. Try again in a moment.'
}

export default function AuthScreen() {
  const [mode, setMode] = useState('signin')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(
    isSupabaseConfigured ? '' : 'Sign-in is not configured for this environment yet.',
  )
  const [busy, setBusy] = useState(false)
  const [confirmationEmail, setConfirmationEmail] = useState('')

  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const passwordRef = useRef(null)

  function switchMode(nextMode) {
    if (nextMode === mode) return
    setMode(nextMode)
    setError('')
    setPassword('')
    setShowPassword(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!supabase) {
      setError('Sign-in is not configured for this environment yet.')
      return
    }

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (mode === 'signup' && !trimmedName) {
      setError('Enter your full name.')
      nameRef.current?.focus()
      return
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Enter a valid email address.')
      emailRef.current?.focus()
      return
    }
    if (mode === 'signup' && password.length < 8) {
      setError('Use at least 8 characters for your password.')
      passwordRef.current?.focus()
      return
    }
    if (mode === 'signin' && !password) {
      setError('Enter your password.')
      passwordRef.current?.focus()
      return
    }

    setBusy(true)
    setError('')

    try {
      if (mode === 'signin') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        })
        if (signInError) {
          console.warn('[v0] Sign in failed:', signInError.code || signInError.message)
          setError(authErrorMessage(signInError, 'signin'))
          return
        }
        return
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          data: { full_name: trimmedName },
          emailRedirectTo: getEmailRedirectUrl(),
        },
      })

      if (signUpError) {
        console.warn('[v0] Sign up failed:', signUpError.code || signUpError.message)
        setError(authErrorMessage(signUpError, 'signup'))
        return
      }

      if (!data?.session) {
        setConfirmationEmail(trimmedEmail)
      }
    } catch (requestError) {
      console.error('[v0] Auth request failed:', requestError)
      setError('Something went wrong. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[1.05fr_0.95fr]">
      <section className="on-dark flex flex-col justify-between gap-8 bg-ink px-5 pb-9 pt-6 text-paper sm:px-10 sm:pb-12 sm:pt-9 md:min-h-screen md:px-8 md:py-8 lg:px-14 lg:py-12">
        <BrandMark onDark className="hidden md:inline-flex" />

        <div className="mx-auto w-full max-w-xl">
          <div className="overflow-hidden rounded-2xl border border-white/10">
            <img
              src="/logo.png"
              alt="Camplan — Faster, cheaper, better."
              width="1672"
              height="941"
              className="h-auto w-full"
            />
          </div>
          <p className="mt-6 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-amber sm:mt-8">
            Marketing campaign planner
          </p>
          <h1 className="mt-3 text-balance text-[34px] font-extrabold leading-[1.02] tracking-[-0.04em] sm:text-4xl lg:text-5xl">
            Every campaign,
            <br />
            <span className="text-amber">on one page.</span>
          </h1>
          <p className="mt-4 max-w-md text-pretty text-sm leading-relaxed text-paper/70 sm:text-base">
            Briefs, owners, launch dates and budget tracking in one calm workspace — built
            for marketing leads who would rather steer than chase.
          </p>
        </div>

        <ul className="mx-auto hidden w-full max-w-xl flex-col gap-2.5 text-sm text-paper/80 lg:flex">
          {FEATURES.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber text-ink"
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <span className="leading-relaxed">{feature}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex items-center justify-center px-4 py-9 sm:px-8 sm:py-12 md:min-h-screen md:px-6 md:py-10 lg:px-12">
        <div className="animate-rise w-full max-w-md">
          {confirmationEmail ? (
            <div
              role="status"
              className="rounded-3xl border border-line bg-surface p-6 shadow-card sm:p-8"
            >
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cobalt/10 text-cobalt">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-ink">
                Check your inbox
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                We sent a confirmation link to{' '}
                <strong className="font-bold text-ink">{confirmationEmail}</strong>. Open it
                to finish setting up your workspace.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                If you already have an account, sign in instead.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmationEmail('')
                  setMode('signin')
                  setPassword('')
                }}
                className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-paper"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <>
              <div
                className="grid grid-cols-2 rounded-full bg-ink/[0.06] p-1"
                role="group"
                aria-label="Choose sign in or create account"
              >
                {[
                  { id: 'signin', label: 'Sign in' },
                  { id: 'signup', label: 'Create account' },
                ].map((option) => {
                  const isActive = mode === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => switchMode(option.id)}
                      disabled={busy}
                      aria-pressed={isActive}
                      className={`h-10 rounded-full text-sm font-bold transition-colors ${
                        isActive
                          ? 'bg-surface text-ink shadow-sm'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>

              <h2 className="mt-7 text-balance text-2xl font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-3xl">
                {mode === 'signin'
                  ? 'Sign in to your workspace'
                  : 'Create your workspace'}
              </h2>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">
                {mode === 'signin'
                  ? 'Pick up where your plans left off.'
                  : 'Start with a blank plan, or load a sample to explore first.'}
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
                {mode === 'signup' ? (
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="auth-name"
                      className="text-xs font-bold tracking-wide text-ink/80"
                    >
                      Full name
                    </label>
                    <div className="relative">
                      <User
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70"
                      />
                      <input
                        ref={nameRef}
                        id="auth-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        maxLength={120}
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        placeholder="Jordan Lee"
                        className={`${INPUT_CLASS} pl-10`}
                      />
                    </div>
                  </div>
                ) : null}

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-email"
                    className="text-xs font-bold tracking-wide text-ink/80"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70"
                    />
                    <input
                      ref={emailRef}
                      id="auth-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@company.com"
                      className={`${INPUT_CLASS} pl-10`}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-password"
                    className="text-xs font-bold tracking-wide text-ink/80"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70"
                    />
                    <input
                      ref={passwordRef}
                      id="auth-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={
                        mode === 'signin' ? 'current-password' : 'new-password'
                      }
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={
                        mode === 'signin' ? 'Your password' : 'At least 8 characters'
                      }
                      className={`${INPUT_CLASS} pl-10 pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {mode === 'signup' ? (
                    <p className="text-xs leading-relaxed text-muted">
                      Use at least 8 characters.
                    </p>
                  ) : null}
                </div>

                {error ? (
                  <div
                    id="auth-error"
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={busy || !isSupabaseConfigured}
                  className="mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-cobalt px-5 text-[15px] font-bold text-surface transition-colors hover:bg-cobalt-deep disabled:opacity-60"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : null}
                  {busy
                    ? mode === 'signin'
                      ? 'Signing in…'
                      : 'Creating account…'
                    : mode === 'signin'
                      ? 'Sign in'
                      : 'Create account'}
                  {!busy ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
                </button>

                {mode === 'signup' ? (
                  <p className="text-center text-xs leading-relaxed text-muted">
                    We&apos;ll email you a confirmation link before your first sign-in.
                  </p>
                ) : null}
              </form>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
