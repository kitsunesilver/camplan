import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, Loader2, Plus, Sparkles } from 'lucide-react'
import PageHeader from './PageHeader'
import RunwayTimeline from './RunwayTimeline'
import CampaignCard from './CampaignCard'
import {
  computePortfolio,
  getUpcomingItems,
} from '../lib/campaigns'
import {
  formatCurrency,
  formatFullDate,
  formatShortMonth,
  todayISO,
} from '../lib/dates'

const FILTERS = ['Active', 'Draft', 'Paused', 'Completed', 'All']

function MetricsBand({ stats, totalCount }) {
  const activeSpend = stats.activeSpend
  const spendNote = activeSpend.over
    ? `${formatCurrency(Math.abs(activeSpend.variance))} over live budgets`
    : activeSpend.hasBudget
      ? `${activeSpend.pct}% of live budgets`
      : activeSpend.actual > 0
        ? 'No live budget set'
        : 'No live spend logged'

  const metrics = [
    {
      label: 'Live campaigns',
      value: stats.activeCount,
      note: `of ${totalCount} total`,
      alert: false,
    },
    {
      label: 'Open tasks',
      value: stats.activeOpenTasks,
      note:
        stats.activeTasksTotal > 0
          ? `${stats.activeTasksDone} of ${stats.activeTasksTotal} live tasks done`
          : 'Across live campaigns',
      alert: false,
    },
    {
      label: 'Planned spend',
      value: formatCurrency(stats.activeBudget),
      note: 'Budgets on live campaigns',
      alert: false,
    },
    {
      label: 'Actual spend',
      value: formatCurrency(stats.activeActual),
      note: spendNote,
      alert: activeSpend.over,
    },
  ]

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line lg:grid-cols-4">
      {metrics.map((metric) => (
        <div key={metric.label} className="bg-surface p-4 sm:p-5">
          <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
            {metric.label}
          </dt>
          <dd className="mt-2.5">
            <span className="block text-2xl font-extrabold leading-none tracking-[-0.035em] text-ink tabular-nums sm:text-[28px]">
              {metric.value}
            </span>
            <span
              className={`mt-2 block text-xs leading-relaxed ${
                metric.alert ? 'font-semibold text-rose' : 'text-muted'
              }`}
            >
              {metric.note}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function UpcomingRail({ items, onSelectCampaign }) {
  return (
    <aside
      aria-labelledby="upcoming-heading"
      className="rounded-3xl border border-line bg-surface p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="upcoming-heading"
          className="text-lg font-extrabold tracking-[-0.02em] text-ink"
        >
          Coming up
        </h2>
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
          Next 14 days
        </span>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-line px-4 py-7 text-center text-sm leading-relaxed text-muted">
          Nothing due in the next two weeks. Your runway is clear.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {items.map((item) => {
            const isTask = item.kind === 'task'
            const kindLabel =
              item.kind === 'launch' ? 'Launch' : item.kind === 'wrap' ? 'Wrap' : 'Task'
            return (
              <li key={item.key}>
                <button
                  type="button"
                  onClick={() => onSelectCampaign(item.campaignId)}
                  className="group flex w-full items-start gap-3 py-3.5 text-left"
                >
                  <span
                    className={`w-11 shrink-0 rounded-xl px-1 py-1.5 text-center font-mono ${
                      item.overdue ? 'bg-rose-soft text-rose' : 'bg-paper text-ink/75'
                    }`}
                  >
                    <span className="block text-[9px] font-medium uppercase leading-tight tracking-[0.1em]">
                      {item.overdue ? 'Late' : formatShortMonth(item.date)}
                    </span>
                    <span className="mt-0.5 block text-sm font-semibold leading-none">
                      {item.date.slice(8, 10)}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block font-mono text-[10px] font-medium uppercase tracking-[0.12em] ${
                        item.overdue ? 'text-rose' : 'text-muted'
                      }`}
                    >
                      {isTask && item.overdue ? 'Overdue task' : kindLabel}
                    </span>
                    <span className="mt-0.5 block text-sm font-bold leading-snug text-ink transition-colors group-hover:text-cobalt">
                      {item.title}
                    </span>
                    <span
                      title={item.context}
                      className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted"
                    >
                      {item.context}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </aside>
  )
}

function EmptyWorkspace({ onNewCampaign, onLoadSample, seeding, seedError }) {
  return (
    <section className="on-dark animate-rise overflow-hidden rounded-3xl bg-ink px-5 py-10 text-paper sm:px-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-amber">
          Fresh workspace
        </p>
        <h1 className="mt-3 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-5xl">
          Turn the next big goal into a plan you can run.
        </h1>
        <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-paper/70 sm:text-base">
          Create your first campaign, or load a working sample plan to see how briefs,
          tasks, calendar deadlines and spend fit together.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onNewCampaign}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-amber px-5 text-sm font-extrabold text-ink transition-colors hover:bg-amber-soft"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create a campaign
          </button>
          <button
            type="button"
            onClick={onLoadSample}
            disabled={seeding}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 text-sm font-bold text-paper transition-colors hover:bg-white/10 disabled:opacity-60"
          >
            {seeding ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            {seeding ? 'Loading sample plan…' : 'Load sample plan'}
          </button>
        </div>
        {seedError ? (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-rose/40 bg-rose/15 px-3.5 py-3 text-sm font-medium text-rose-soft"
          >
            {seedError}
          </p>
        ) : null}
      </div>
    </section>
  )
}

export default function DashboardView({
  campaigns,
  onSelectCampaign,
  onNewCampaign,
  onLoadSample,
  onSetArchived,
}) {
  const [statusFilter, setStatusFilter] = useState('Active')
  const [seeding, setSeeding] = useState(false)
  const [seedError, setSeedError] = useState('')
  const [restoringIds, setRestoringIds] = useState([])
  const [restoreError, setRestoreError] = useState('')

  const today = todayISO()
  const liveCampaigns = useMemo(
    () => campaigns.filter((campaign) => !campaign.archived),
    [campaigns],
  )
  const archivedCampaigns = useMemo(
    () => campaigns.filter((campaign) => campaign.archived),
    [campaigns],
  )
  const stats = useMemo(
    () => computePortfolio(liveCampaigns),
    [liveCampaigns],
  )
  const upcoming = useMemo(
    () => getUpcomingItems(liveCampaigns, today, 14).slice(0, 5),
    [liveCampaigns, today],
  )

  const filterCounts = useMemo(() => {
    const counts = {
      All: liveCampaigns.length,
      Archived: archivedCampaigns.length,
    }
    for (const campaign of liveCampaigns) {
      counts[campaign.status] = (counts[campaign.status] ?? 0) + 1
    }
    return counts
  }, [liveCampaigns, archivedCampaigns])

  const filters =
    archivedCampaigns.length > 0 || statusFilter === 'Archived'
      ? [...FILTERS, 'Archived']
      : FILTERS

  const isArchivedView = statusFilter === 'Archived'

  const filtered = isArchivedView
    ? archivedCampaigns
    : statusFilter === 'All'
      ? liveCampaigns
      : liveCampaigns.filter((campaign) => campaign.status === statusFilter)

  useEffect(() => {
    if (
      statusFilter === 'Archived' &&
      archivedCampaigns.length === 0 &&
      campaigns.length > 0
    ) {
      setStatusFilter('Completed')
    }
  }, [statusFilter, archivedCampaigns.length, campaigns.length])

  async function handleRestore(id) {
    setRestoreError('')
    setRestoringIds((previous) => [...previous, id])
    try {
      await onSetArchived(id, false)
    } catch (error) {
      console.error('[v0] Restoring campaign failed:', error)
      setRestoreError("We couldn't restore that campaign. Please try again.")
    } finally {
      setRestoringIds((previous) => previous.filter((item) => item !== id))
    }
  }

  async function handleLoadSample() {
    setSeeding(true)
    setSeedError('')
    try {
      await onLoadSample()
    } catch (error) {
      console.error('[v0] Loading sample plan failed:', error)
      setSeedError('We could not load the sample plan. Please try again.')
    } finally {
      setSeeding(false)
    }
  }

  if (campaigns.length === 0) {
    return (
      <EmptyWorkspace
        onNewCampaign={onNewCampaign}
        onLoadSample={handleLoadSample}
        seeding={seeding}
        seedError={seedError}
      />
    )
  }

  return (
    <div className="animate-rise flex flex-col gap-6 sm:gap-8">
      <PageHeader
        eyebrow={formatFullDate(today)}
        title="Campaign overview"
        description="What is live, what is due, and what is left to spend — all in one read."
      />

      <MetricsBand stats={stats} totalCount={liveCampaigns.length} />

      <RunwayTimeline
        campaigns={liveCampaigns}
        today={today}
        onSelectCampaign={onSelectCampaign}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        <section aria-labelledby="campaigns-heading" className="min-w-0">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="campaigns-heading"
                className="text-xl font-extrabold tracking-[-0.025em] text-ink sm:text-2xl"
              >
                Campaigns
              </h2>
              <p className="mt-1 text-sm text-muted">
                Open a campaign to see its brief, tasks and spend.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter campaigns by status"
              className="flex flex-wrap gap-1.5"
            >
              {filters.map((filter) => {
                const isActive = statusFilter === filter
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setStatusFilter(filter)}
                    aria-pressed={isActive}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-ink text-paper'
                        : 'border border-line bg-surface text-ink/65 hover:text-ink'
                    }`}
                  >
                    {filter}
                    <span
                      className={`font-mono text-[10px] font-medium ${
                        isActive ? 'text-paper/65' : 'text-muted'
                      }`}
                    >
                      {filterCounts[filter] ?? 0}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {restoreError ? (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose/25 bg-rose-soft px-3.5 py-3 text-sm font-medium leading-relaxed text-rose"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{restoreError}</span>
            </div>
          ) : null}

          {filtered.length > 0 ? (
            <div className="grid gap-4">
              {filtered.map((campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  today={today}
                  onSelect={onSelectCampaign}
                  onRestore={onSetArchived ? handleRestore : undefined}
                  restoring={restoringIds.includes(campaign.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-10 text-center">
              <p className="text-base font-extrabold tracking-[-0.01em] text-ink">
                {isArchivedView
                  ? 'Nothing archived yet.'
                  : `No ${statusFilter.toLowerCase()} campaigns right now.`}
              </p>
              <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted">
                {isArchivedView
                  ? 'Archive a completed campaign to tuck it away. It stays here whenever you need to look back.'
                  : statusFilter === 'Active'
                    ? 'Set a draft campaign to Active, or start something new.'
                    : 'Try another status, or start a new campaign.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter(isArchivedView ? 'Completed' : 'All')
                  }
                  className="h-10 rounded-full border border-line bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-paper"
                >
                  {isArchivedView
                    ? 'View completed campaigns'
                    : 'View all campaigns'}
                </button>
                <button
                  type="button"
                  onClick={onNewCampaign}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-bold text-paper transition-colors hover:bg-ink-soft"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New campaign
                </button>
              </div>
            </div>
          )}
        </section>

        <UpcomingRail items={upcoming} onSelectCampaign={onSelectCampaign} />
      </div>
    </div>
  )
}
