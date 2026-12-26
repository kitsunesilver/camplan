import { useId, useRef, useState } from 'react'
import { AlertCircle, Check, Loader2, Plus, Users, X } from 'lucide-react'
import {
  SHARE_ROLE_DESCRIPTIONS,
  SHARE_ROLE_LABELS,
  SHARE_ROLES,
  validateShareEmail,
} from '../lib/campaigns'

const INPUT_CLASS =
  'h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink placeholder:font-normal placeholder:text-muted transition-colors focus:border-cobalt'

const LABEL_CLASS = 'text-[11px] font-bold tracking-wide text-ink/70'

export default function CampaignSharing({
  campaign,
  campaignRole,
  currentUserEmail,
  onShare,
  onChangeRole,
  onRemoveShare,
}) {
  const idPrefix = useId()
  const emailRef = useRef(null)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('viewer')
  const [emailError, setEmailError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [justShared, setJustShared] = useState('')
  const [listError, setListError] = useState('')
  const [pendingRoleIds, setPendingRoleIds] = useState([])
  const [removingIds, setRemovingIds] = useState([])
  const [roleOverrides, setRoleOverrides] = useState({})

  const shares = campaign.shares ?? []
  const selfEmail = currentUserEmail?.toLowerCase() ?? ''

  async function handleSubmit(event) {
    event.preventDefault()
    const nextError = validateShareEmail(email, currentUserEmail)
    if (nextError) {
      setEmailError(nextError)
      setFormError('')
      emailRef.current?.focus()
      return
    }

    const cleaned = email.trim().toLowerCase()
    setSubmitting(true)
    setEmailError('')
    setFormError('')
    setJustShared('')
    try {
      await onShare(campaign.id, cleaned, role)
      setEmail('')
      setJustShared(cleaned)
      emailRef.current?.focus()
    } catch (error) {
      console.error('[v0] Sharing campaign failed:', error)
      setFormError("We couldn't share this campaign. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRoleChange(share, nextRole) {
    setListError('')
    setJustShared('')
    setPendingRoleIds((previous) => [...previous, share.id])
    setRoleOverrides((previous) => ({ ...previous, [share.id]: nextRole }))
    try {
      await onChangeRole(share.id, nextRole)
    } catch (error) {
      console.error('[v0] Updating teammate access failed:', error)
      setListError(`We couldn't change ${share.email}'s access. Please try again.`)
    } finally {
      setPendingRoleIds((previous) => previous.filter((id) => id !== share.id))
      setRoleOverrides((previous) => {
        const next = { ...previous }
        delete next[share.id]
        return next
      })
    }
  }

  async function handleRemove(share) {
    setListError('')
    setJustShared('')
    setRemovingIds((previous) => [...previous, share.id])
    try {
      await onRemoveShare(share.id)
    } catch (error) {
      console.error('[v0] Removing teammate failed:', error)
      setListError(`We couldn't remove ${share.email}. Please try again.`)
    } finally {
      setRemovingIds((previous) => previous.filter((id) => id !== share.id))
    }
  }

  return (
    <section
      aria-labelledby={`${idPrefix}-heading`}
      className="flex flex-col gap-3.5 border-t border-line pt-5"
    >
      <div>
        <h3
          id={`${idPrefix}-heading`}
          className="inline-flex items-center gap-2 text-base font-extrabold tracking-[-0.02em] text-ink sm:text-lg"
        >
          <Users className="h-4 w-4 text-muted" aria-hidden="true" />
          Teammates
        </h3>
        <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
          Add the email a teammate signs in with. They keep their own workspace
          and this campaign appears in it.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-line bg-paper/60 p-3.5"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-1">
            <label htmlFor={`${idPrefix}-email`} className={LABEL_CLASS}>
              Teammate email
            </label>
            <input
              ref={emailRef}
              id={`${idPrefix}-email`}
              type="email"
              inputMode="email"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setJustShared('')
                if (emailError) setEmailError('')
              }}
              placeholder="teammate@company.com"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? `${idPrefix}-email-error` : undefined}
              className={`${INPUT_CLASS} ${emailError ? 'border-rose' : ''}`}
            />
          </div>

          <div className="flex flex-col gap-1 sm:w-32">
            <label htmlFor={`${idPrefix}-role`} className={LABEL_CLASS}>
              Access
            </label>
            <select
              id={`${idPrefix}-role`}
              value={role}
              onChange={(event) => setRole(event.target.value)}
              aria-describedby={`${idPrefix}-role-hint`}
              className={`${INPUT_CLASS} font-semibold`}
            >
              {SHARE_ROLES.map((value) => (
                <option key={value} value={value}>
                  {value === 'editor' ? 'Editor' : 'Viewer'}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-bold text-paper transition-colors hover:bg-ink-soft disabled:opacity-60 sm:min-w-24"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? 'Sharing…' : 'Share'}
          </button>
        </div>

        <p
          id={`${idPrefix}-role-hint`}
          className="mt-2 text-xs leading-relaxed text-muted"
        >
          {SHARE_ROLE_DESCRIPTIONS[role]}
        </p>

        {emailError ? (
          <p
            id={`${idPrefix}-email-error`}
            className="mt-2 text-xs font-medium text-rose"
          >
            {emailError}
          </p>
        ) : null}

        {formError ? (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        ) : null}

        {justShared ? (
          <p
            role="status"
            className="mt-2.5 flex items-start gap-1.5 text-xs font-semibold leading-relaxed text-ink"
          >
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" aria-hidden="true" />
            <span>
              Shared with {justShared}. They will see it the next time their
              workspace refreshes.
            </span>
          </p>
        ) : null}
      </form>

      {listError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{listError}</span>
        </div>
      ) : null}

      {shares.length > 0 ? (
        <ul className="flex flex-col divide-y divide-line">
          {shares.map((share) => {
            const roleId = `${idPrefix}-role-${share.id}`
            const rolePending = pendingRoleIds.includes(share.id)
            const removing = removingIds.includes(share.id)
            const pending = rolePending || removing
            const isSelf = campaignRole !== 'owner' && share.email === selfEmail
            return (
              <li key={share.id} className="flex items-center gap-2 py-2.5">
                <span
                  className="min-w-0 flex-1 truncate font-mono text-xs font-medium text-ink"
                  title={share.email}
                >
                  {share.email}
                </span>

                {isSelf ? (
                  <span className="shrink-0 rounded-full bg-amber-soft px-2.5 py-1 text-[11px] font-bold leading-none text-ink">
                    You · {SHARE_ROLE_LABELS[share.role] ?? 'Viewer'}
                  </span>
                ) : (
                  <>
                    <label htmlFor={roleId} className="sr-only">
                      Access for {share.email}
                    </label>
                    <select
                      id={roleId}
                      value={roleOverrides[share.id] ?? share.role}
                      disabled={pending}
                      onChange={(event) => handleRoleChange(share, event.target.value)}
                      className="h-9 rounded-lg border border-line bg-surface px-2 text-xs font-semibold text-ink transition-colors focus:border-cobalt disabled:opacity-50"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="editor">Editor</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleRemove(share)}
                      disabled={pending}
                      aria-label={`Remove ${share.email}`}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-rose-soft hover:text-rose disabled:opacity-50"
                    >
                      {removing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <X className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-line px-4 py-5 text-center text-sm text-muted">
          Just you for now. Add a teammate above to let them see this campaign.
        </p>
      )}
    </section>
  )
}
