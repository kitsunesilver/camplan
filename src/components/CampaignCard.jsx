import { ArrowUpRight, CalendarDays, Users } from 'lucide-react'
import StatusPill from './ui/StatusPill'
import SpendMeter from './ui/SpendMeter'
import { SHARE_ROLE_LABELS, getSpendSnapshot } from '../lib/campaigns'
import {
  describeCampaignTiming,
  formatCurrency,
  formatDateRange,
} from '../lib/dates'

export default function CampaignCard({ campaign, today, onSelect }) {
  const spend = getSpendSnapshot(campaign.budget, campaign.actualSpend)
  const taskTotal = campaign.tasks.length
  const taskDone = campaign.tasks.filter((task) => task.done).length
  const taskPct = taskTotal > 0 ? (taskDone / taskTotal) * 100 : 0
  const timing = describeCampaignTiming(campaign.startDate, campaign.endDate, today)
  const sharedRole = campaign.role && campaign.role !== 'owner' ? campaign.role : null

  return (
    <article className="group relative rounded-2xl border border-line bg-surface transition duration-200 hover:border-cobalt/35 hover:shadow-card">
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={campaign.status} />
              {sharedRole ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2 py-1 text-[11px] font-bold leading-none text-ink">
                  <Users className="h-3 w-3" aria-hidden="true" />
                  Shared · {SHARE_ROLE_LABELS[sharedRole]}
                </span>
              ) : null}
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                {timing}
              </span>
            </div>
            <h3 className="mt-3 text-balance text-lg font-extrabold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-cobalt sm:text-xl">
              {campaign.name}
            </h3>
          </div>
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-ink/55 transition-colors group-hover:border-cobalt group-hover:bg-cobalt group-hover:text-surface"
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
          {campaign.goal}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {campaign.channels.map((channel) => (
            <span
              key={channel}
              className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-semibold leading-none text-ink/65"
            >
              {channel}
            </span>
          ))}
        </div>

        <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2 sm:gap-6">
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold text-muted">Spend</span>
              <span className="font-mono font-medium text-ink">
                {formatCurrency(spend.actual)}{' '}
                <span className="text-muted">/ {formatCurrency(spend.planned)}</span>
              </span>
            </div>
            <SpendMeter budget={campaign.budget} actual={campaign.actualSpend} />
          </div>

          <div>
            <div className="mb-2 flex items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold text-muted">Tasks</span>
              <span className="font-mono font-medium text-ink">
                {taskDone} / {taskTotal} done
              </span>
            </div>
            <div
              role="img"
              aria-label={`${taskDone} of ${taskTotal} tasks done`}
              className="h-2 overflow-hidden rounded-full bg-ink/10"
            >
              <div
                className="h-full rounded-full bg-ink"
                style={{ width: `${taskPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 font-mono text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDateRange(campaign.startDate, campaign.endDate)}
          </span>
          {spend.over ? (
            <span className="font-semibold text-rose">
              Over budget by {formatCurrency(Math.abs(spend.variance))}
            </span>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(campaign.id)}
        aria-label={`Open campaign: ${campaign.name}`}
        className="absolute inset-0 z-10 rounded-2xl"
      />
    </article>
  )
}
