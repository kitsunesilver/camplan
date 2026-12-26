import { useEffect, useId, useRef, useState } from 'react'
import { AlertCircle, Check, ChevronDown, Loader2, X } from 'lucide-react'
import Modal from './ui/Modal'
import {
  CHANNELS,
  STATUSES,
  campaignToFormValues,
  emptyCampaignInput,
  validateCampaignInput,
} from '../lib/campaigns'

const INPUT_CLASS =
  'h-11 w-full rounded-xl border bg-surface px-3.5 text-[15px] font-medium text-ink placeholder:font-normal placeholder:text-muted transition-colors focus:border-cobalt'

const LABEL_CLASS = 'text-xs font-bold tracking-wide text-ink/80'

function fieldBorder(hasError) {
  return hasError ? 'border-rose' : 'border-line'
}

export default function CampaignModal({
  isOpen,
  onClose,
  onSave,
  initialCampaign,
}) {
  const isEditing = Boolean(initialCampaign)
  const rawId = useId()
  const idPrefix = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const fieldId = (name) => `${idPrefix}-${name}`

  const [values, setValues] = useState(() => emptyCampaignInput())
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const nameRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    setValues(
      initialCampaign ? campaignToFormValues(initialCampaign) : emptyCampaignInput(),
    )
    setErrors({})
    setSubmitError('')
    setSaving(false)
    // Reset on open or when switching campaigns, not when SWR revalidates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialCampaign?.id])

  function updateField(name, value) {
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => {
      if (!previous[name]) return previous
      const next = { ...previous }
      delete next[name]
      return next
    })
  }

  function toggleChannel(channel) {
    setValues((previous) => {
      const selected = previous.channels.includes(channel)
      return {
        ...previous,
        channels: selected
          ? previous.channels.filter((item) => item !== channel)
          : [...previous.channels, channel],
      }
    })
    setErrors((previous) => {
      if (!previous.channels) return previous
      const next = { ...previous }
      delete next.channels
      return next
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const payload = {
      name: values.name.trim(),
      goal: values.goal.trim(),
      startDate: values.startDate,
      endDate: values.endDate,
      channels: values.channels,
      budget: values.budget === '' ? Number.NaN : Number(values.budget),
      actualSpend: values.actualSpend === '' ? 0 : Number(values.actualSpend),
      status: values.status,
    }

    const nextErrors = validateCampaignInput(payload)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setSubmitError('Check the highlighted fields and try again.')
      const firstInvalid = [
        'name',
        'goal',
        'startDate',
        'endDate',
        'channels',
        'budget',
        'actualSpend',
        'status',
      ].find((field) => nextErrors[field])
      if (firstInvalid) document.getElementById(fieldId(firstInvalid))?.focus()
      return
    }

    setSaving(true)
    setSubmitError('')

    try {
      await onSave(payload, initialCampaign?.id ?? null)
      onClose()
    } catch (error) {
      console.error('[v0] Saving campaign failed:', error)
      setSubmitError(
        "We couldn't save this campaign. Check your connection and try again.",
      )
    } finally {
      setSaving(false)
    }
  }

  const titleId = `${idPrefix}-title`

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      labelledBy={titleId}
      dismissible={!saving}
      initialFocusRef={nameRef}
      size="lg"
    >
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-5">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
            Campaign brief
          </p>
          <h2
            id={titleId}
            className="mt-1 text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl"
          >
            {isEditing ? 'Edit campaign' : 'New campaign'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          aria-label="Close dialog"
          className="-mr-1 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-paper hover:text-ink disabled:opacity-50"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={fieldId('name')} className={LABEL_CLASS}>
                Campaign name
              </label>
              <input
                ref={nameRef}
                id={fieldId('name')}
                type="text"
                required
                maxLength={120}
                value={values.name}
                onChange={(event) => updateField('name', event.target.value)}
                placeholder="e.g. Spring product launch"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? fieldId('name-error') : undefined}
                className={`${INPUT_CLASS} ${fieldBorder(errors.name)}`}
              />
              {errors.name ? (
                <p id={fieldId('name-error')} className="text-xs font-medium text-rose">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor={fieldId('goal')} className={LABEL_CLASS}>
                Goal
              </label>
              <textarea
                id={fieldId('goal')}
                rows={3}
                required
                maxLength={600}
                value={values.goal}
                onChange={(event) => updateField('goal', event.target.value)}
                placeholder="What should this campaign achieve? Include the number that proves it worked."
                aria-invalid={Boolean(errors.goal)}
                aria-describedby={errors.goal ? fieldId('goal-error') : undefined}
                className={`min-h-[96px] w-full resize-y rounded-xl border bg-surface px-3.5 py-2.5 text-[15px] font-medium leading-relaxed text-ink placeholder:font-normal placeholder:text-muted transition-colors focus:border-cobalt ${fieldBorder(
                  errors.goal,
                )}`}
              />
              {errors.goal ? (
                <p id={fieldId('goal-error')} className="text-xs font-medium text-rose">
                  {errors.goal}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={fieldId('startDate')} className={LABEL_CLASS}>
                  Start date
                </label>
                <input
                  id={fieldId('startDate')}
                  type="date"
                  required
                  value={values.startDate}
                  onChange={(event) => updateField('startDate', event.target.value)}
                  aria-invalid={Boolean(errors.startDate)}
                  aria-describedby={
                    errors.startDate ? fieldId('startDate-error') : undefined
                  }
                  className={`${INPUT_CLASS} px-3 font-mono text-sm ${fieldBorder(
                    errors.startDate,
                  )}`}
                />
                {errors.startDate ? (
                  <p
                    id={fieldId('startDate-error')}
                    className="text-xs font-medium text-rose"
                  >
                    {errors.startDate}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={fieldId('endDate')} className={LABEL_CLASS}>
                  End date
                </label>
                <input
                  id={fieldId('endDate')}
                  type="date"
                  required
                  value={values.endDate}
                  onChange={(event) => updateField('endDate', event.target.value)}
                  aria-invalid={Boolean(errors.endDate)}
                  aria-describedby={
                    errors.endDate ? fieldId('endDate-error') : undefined
                  }
                  className={`${INPUT_CLASS} px-3 font-mono text-sm ${fieldBorder(
                    errors.endDate,
                  )}`}
                />
                {errors.endDate ? (
                  <p id={fieldId('endDate-error')} className="text-xs font-medium text-rose">
                    {errors.endDate}
                  </p>
                ) : null}
              </div>
            </div>

            <fieldset
              aria-describedby={errors.channels ? fieldId('channels-error') : undefined}
            >
              <legend className={LABEL_CLASS}>Channels</legend>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                Pick every channel this campaign runs on.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CHANNELS.map((channel) => {
                  const isSelected = values.channels.includes(channel)
                  return (
                    <button
                      key={channel}
                      id={channel === CHANNELS[0] ? fieldId('channels') : undefined}
                      type="button"
                      onClick={() => toggleChannel(channel)}
                      aria-pressed={isSelected}
                      className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                        isSelected
                          ? 'border-cobalt bg-cobalt/10 text-cobalt'
                          : 'border-line bg-surface text-ink/70 hover:border-ink/25 hover:text-ink'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                      ) : null}
                      {channel}
                    </button>
                  )
                })}
              </div>
              {errors.channels ? (
                <p
                  id={fieldId('channels-error')}
                  className="mt-1.5 text-xs font-medium text-rose"
                >
                  {errors.channels}
                </p>
              ) : null}
            </fieldset>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={fieldId('budget')} className={LABEL_CLASS}>
                  Planned budget
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted"
                  >
                    $
                  </span>
                  <input
                    id={fieldId('budget')}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    required
                    value={values.budget}
                    onChange={(event) => updateField('budget', event.target.value)}
                    placeholder="25000"
                    aria-invalid={Boolean(errors.budget)}
                    aria-describedby={errors.budget ? fieldId('budget-error') : undefined}
                    className={`${INPUT_CLASS} pl-7 font-mono text-sm ${fieldBorder(
                      errors.budget,
                    )}`}
                  />
                </div>
                {errors.budget ? (
                  <p id={fieldId('budget-error')} className="text-xs font-medium text-rose">
                    {errors.budget}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor={fieldId('actualSpend')} className={LABEL_CLASS}>
                  Actual spend
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-sm text-muted"
                  >
                    $
                  </span>
                  <input
                    id={fieldId('actualSpend')}
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={values.actualSpend}
                    onChange={(event) => updateField('actualSpend', event.target.value)}
                    placeholder="0"
                    aria-invalid={Boolean(errors.actualSpend)}
                    aria-describedby={
                      errors.actualSpend ? fieldId('actualSpend-error') : undefined
                    }
                    className={`${INPUT_CLASS} pl-7 font-mono text-sm ${fieldBorder(
                      errors.actualSpend,
                    )}`}
                  />
                </div>
                {errors.actualSpend ? (
                  <p
                    id={fieldId('actualSpend-error')}
                    className="text-xs font-medium text-rose"
                  >
                    {errors.actualSpend}
                  </p>
                ) : null}
              </div>

              <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
                <label htmlFor={fieldId('status')} className={LABEL_CLASS}>
                  Status
                </label>
                <div className="relative">
                  <select
                    id={fieldId('status')}
                    value={values.status}
                    onChange={(event) => updateField('status', event.target.value)}
                    aria-invalid={Boolean(errors.status)}
                    aria-describedby={errors.status ? fieldId('status-error') : undefined}
                    className={`${INPUT_CLASS} appearance-none pr-9 text-sm font-semibold ${fieldBorder(
                      errors.status,
                    )}`}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  />
                </div>
                {errors.status ? (
                  <p id={fieldId('status-error')} className="text-xs font-medium text-rose">
                    {errors.status}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-line bg-surface px-5 pb-5 pt-4 sm:px-6">
          {submitError ? (
            <div
              role="alert"
              className="mb-3 flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-11 rounded-xl border border-line bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-paper disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-cobalt px-5 text-sm font-bold text-surface transition-colors hover:bg-cobalt-deep disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              {saving
                ? 'Saving…'
                : isEditing
                  ? 'Save changes'
                  : 'Create campaign'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
