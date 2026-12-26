import { useMemo } from 'react'
import { Plus, ReceiptText } from 'lucide-react'
import PageHeader from './PageHeader'
import StatusPill from './ui/StatusPill'
import SpendMeter from './ui/SpendMeter'
import {
  STATUS_ORDER,
  computePortfolio,
  getSpendSnapshot,
} from '../lib/campaigns'
import {
  describeCampaignTiming,
  formatCurrency,
  todayISO,
} from '../lib/dates'

function PortfolioSummary({ stats, campaignCount }) {
  const spend = stats.totalSpend
  const varianceValue = spend.over
    ? `-${formatCurrency(Math.abs(spend.variance))}`
    : formatCurrency(spend.variance)
  const usageNote = spend.hasBudget
    ? `${spend.pct}% of planned budget used`
    : spend.actual > 0
      ? 'Spend logged with no planned budget'
      : 'No planned budget yet'

  const metrics = [
    {
      label: 'Planned budget',
      value: formatCurrency(spend.planned),
      note: `${campaignCount} ${campaignCount === 1 ? 'campaign' : 'campaigns'} in the ledger`,
      tone: 'text-ink',
    },
    {
      label: 'Actual spend',
      value: formatCurrency(spend.actual),
      note: 'Logged to date',
      tone: 'text-ink',
    },
    {
      label: 'Variance',
      value: varianceValue,
      note: spend.over ? 'Over plan' : 'Left to spend',
      tone: spend.over ? 'text-rose' : 'text-ink',
      noteTone: spend.over ? 'text-rose' : 'text-muted',
      wide: true,
    },
  ]

  return (
    <section
      aria-labelledby="spend-summary-heading"
      className="rounded-3xl border border-line bg-surface p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
            Portfolio spend
          </p>
          <h2
            id="spend-summary-heading"
            className="mt-1 text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl"
          >
            Plan against actual, across every campaign
          </h2>
        </div>
        <span
          className={`rounded-full px-3 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.1em] ${
            stats.overBudgetCount > 0
              ? 'bg-rose-soft text-rose'
              : 'border border-line bg-paper text-muted'
          }`}
        >
          {stats.overBudgetCount > 0
            ? `${stats.overBudgetCount} over budget`
            : 'All on plan'}
        </span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className={metric.wide ? 'col-span-2 sm:col-span-1' : ''}
          >
            <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
              {metric.label}
            </dt>
            <dd className="mt-1.5">
              <span
                className={`block text-[22px] font-extrabold leading-none tracking-[-0.03em] tabular-nums sm:text-3xl ${metric.tone}`}
              >
                {metric.value}
              </span>
              <span
                className={`mt-2 block text-xs leading-relaxed ${metric.noteTone ?? 'text-muted'}`}
              >
                {metric.note}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-7">
        <SpendMeter budget={spend.planned} actual={spend.actual} size="lg" />
        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
          <span>{usageNote}</span>
          <span>{formatCurrency(spend.planned)} planned</span>
        </div>
      </div>
    </section>
  )
}

function SpendRow({ campaign, today, onSelect }) {
  const spend = getSpendSnapshot(campaign.budget, campaign.actualSpend)
  const timing = describeCampaignTiming(campaign.startDate, campaign.endDate, today)
  const varianceValue = spend.over
    ? `-${formatCurrency(Math.abs(spend.variance))}`
    : formatCurrency(spend.variance)
  const pctLabel = spend.hasBudget
    ? `${spend.pct}%`
    : spend.actual > 0
      ? 'No budget'
      : '—'

  return (
    <article className="group relative transition-colors hover:bg-paper/60">
      <div className="px-4 py-4 sm:px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_110px_110px_120px] lg:items-center lg:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill status={campaign.status} />
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              {timing}
            </span>
            {spend.over ? (
              <span className="rounded-full bg-rose-soft px-2 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.08em] text-rose">
                Over budget
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 text-[15px] font-extrabold leading-snug tracking-[-0.015em] text-ink transition-colors group-hover:text-cobalt sm:text-base">
            {campaign.name}
          </h3>
          <div className="mt-3 flex items-center gap-3">
            <SpendMeter
              budget={campaign.budget}
              actual={campaign.actualSpend}
              className="flex-1"
            />
            <span className="w-16 shrink-0 text-right font-mono text-[11px] font-medium leading-none text-ink/70">
              {pctLabel}
            </span>
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-3 lg:contents">
          <div className="lg:text-right">
            <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted lg:hidden">
              Planned
            </span>
            <span className="mt-0.5 block font-mono text-sm font-medium text-ink tabular-nums">
              {formatCurrency(spend.planned)}
            </span>
          </div>
          <div className="lg:text-right">
            <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted lg:hidden">
              Actual
            </span>
            <span className="mt-0.5 block font-mono text-sm font-medium text-ink tabular-nums">
              {formatCurrency(spend.actual)}
            </span>
          </div>
          <div className="lg:text-right">
            <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted lg:hidden">
              Variance
            </span>
            <span
              className={`mt-0.5 block font-mono text-sm font-semibold tabular-nums ${
                spend.over ? 'text-rose' : 'text-ink'
              }`}
            >
              {varianceValue}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(campaign.id)}
        aria-label={`Open campaign: ${campaign.name}`}
        className="focus-inset absolute inset-0 z-10"
      />
    </article>
  )
}

export default function SpendView({ campaigns, onSelectCampaign, onNewCampaign }) {
  const today = todayISO()
  const stats = useMemo(() => computePortfolio(campaigns), [campaigns])
  const sorted = useMemo(
    () =>
      [...campaigns].sort(
        (a, b) =>
          STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
          a.startDate.localeCompare(b.startDate),
      ),
    [campaigns],
  )

  if (campaigns.length === 0) {
    return (
      <div className="animate-rise flex flex-col gap-6">
        <PageHeader
          eyebrow="Spend"
          title="Planned vs actual"
          description="See where budget is committed, what has been spent, and what is running hot."
        />
        <div className="rounded-3xl border border-dashed border-line bg-surface px-5 py-12 text-center">
          <span
            aria-hidden="true"
            className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-paper text-ink/70"
          >
            <ReceiptText className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-xl font-extrabold tracking-[-0.02em] text-ink">
            No spend to track yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
            Create a campaign with a planned budget and actual spend, and it will
            appear in this ledger.
          </p>
          <button
            type="button"
            onClick={onNewCampaign}
            className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-bold text-paper transition-colors hover:bg-ink-soft"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New campaign
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-rise flex flex-col gap-6 sm:gap-8">
      <PageHeader
        eyebrow="Spend"
        title="Planned vs actual"
        description="See where budget is committed, what has been spent, and what is running hot."
      />

      <PortfolioSummary stats={stats} campaignCount={campaigns.length} />

      <section aria-labelledby="ledger-heading" className="flex flex-col gap-4">
        <div>
          <h2
            id="ledger-heading"
            className="text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl"
          >
            Campaign ledger
          </h2>
          <p className="mt-1 text-sm text-muted">
            Open a campaign to log spend or adjust its budget.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-line bg-surface">
          <div
            aria-hidden="true"
            className="hidden border-b border-line bg-paper/50 px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted lg:grid lg:grid-cols-[minmax(0,1fr)_110px_110px_120px] lg:gap-4"
          >
            <span>Campaign</span>
            <span className="text-right">Planned</span>
            <span className="text-right">Actual</span>
            <span className="text-right">Variance</span>
          </div>
          <div className="divide-y divide-line">
            {sorted.map((campaign) => (
              <SpendRow
                key={campaign.id}
                campaign={campaign}
                today={today}
                onSelect={onSelectCampaign}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
