import {
  addDays,
  daysBetween,
  describeCampaignTiming,
  formatDateRange,
  formatDayMonth,
  startOfWeek,
} from '../lib/dates'

const WINDOW_DAYS = 42
const WEEK_BOUNDARY_LINES = [1, 2, 3, 4, 5]
const TICK_OFFSETS = [0, 14, 28, 42]

export default function RunwayTimeline({
  campaigns,
  today,
  onSelectCampaign,
}) {
  const windowStart = startOfWeek(today)
  const windowEnd = addDays(windowStart, WINDOW_DAYS - 1)

  const active = campaigns.filter((campaign) => campaign.status === 'Active')
  const shown = active.slice(0, 6)
  const hiddenCount = Math.max(0, active.length - shown.length)

  const todayIndex = daysBetween(windowStart, today)
  const todayLeft = (Math.min(WINDOW_DAYS, Math.max(0, todayIndex)) / WINDOW_DAYS) * 100

  const rows = shown.map((campaign) => {
    const startIndex = daysBetween(windowStart, campaign.startDate)
    const endIndex = daysBetween(windowStart, campaign.endDate)
    const clippedStart = Math.max(0, startIndex)
    const clippedEnd = Math.min(WINDOW_DAYS - 1, endIndex)
    const overlaps = clippedStart <= clippedEnd

    return {
      campaign,
      overlaps,
      left: (clippedStart / WINDOW_DAYS) * 100,
      width: overlaps
        ? Math.max(2.4, ((clippedEnd - clippedStart + 1) / WINDOW_DAYS) * 100)
        : 0,
    }
  })

  return (
    <section
      aria-labelledby="runway-heading"
      className="on-dark rounded-3xl bg-ink p-5 text-paper sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="runway-heading"
            className="text-lg font-extrabold tracking-[-0.02em] sm:text-xl"
          >
            Campaign runway
          </h2>
          <p className="mt-1 text-sm text-paper/60">
            Live campaigns plotted across the next six weeks.
          </p>
        </div>
        <span className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-paper/65">
          {formatDayMonth(windowStart)} – {formatDayMonth(windowEnd)}
        </span>
      </div>

      {active.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-white/15 px-4 py-8 text-center text-sm leading-relaxed text-paper/65">
          No live campaigns yet. Set a campaign&apos;s status to Active to plot it on
          the runway.
        </p>
      ) : (
        <div className="mt-6">
          <div className="hidden sm:grid sm:grid-cols-[minmax(150px,220px)_minmax(0,1fr)] sm:gap-x-5">
            <span aria-hidden="true" />
            <div
              aria-hidden="true"
              className="relative h-5 font-mono text-[10px] uppercase tracking-[0.1em] text-paper/60"
            >
              {TICK_OFFSETS.map((offset, index) => {
                const isFirst = index === 0
                const isLast = index === TICK_OFFSETS.length - 1
                return (
                  <span
                    key={offset}
                    className="absolute top-0 whitespace-nowrap"
                    style={{
                      left: isFirst ? '0%' : isLast ? 'auto' : `${(offset / WINDOW_DAYS) * 100}%`,
                      right: isLast ? '0%' : 'auto',
                      transform: isFirst || isLast ? 'none' : 'translateX(-50%)',
                    }}
                  >
                    {isLast
                      ? formatDayMonth(windowEnd)
                      : formatDayMonth(addDays(windowStart, offset))}
                  </span>
                )
              })}
            </div>
          </div>

          <div className="divide-y divide-white/10 sm:border-t sm:border-white/10">
            {rows.map(({ campaign, overlaps, left, width }) => {
              const timing = describeCampaignTiming(campaign.startDate, campaign.endDate, today)
              return (
                <div
                  key={campaign.id}
                  className="grid grid-cols-1 gap-y-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[minmax(150px,220px)_minmax(0,1fr)] sm:items-center sm:gap-x-5 sm:py-3.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectCampaign(campaign.id)}
                    title={formatDateRange(campaign.startDate, campaign.endDate)}
                    className="group min-w-0 rounded-lg text-left"
                  >
                    <span className="block truncate text-sm font-bold text-paper transition-colors group-hover:text-amber">
                      {campaign.name}
                    </span>
                    <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">
                      {timing}
                    </span>
                  </button>

                  <div>
                    <div
                      aria-hidden="true"
                      className="relative h-8 w-full overflow-hidden rounded-lg bg-white/[0.05]"
                    >
                      {WEEK_BOUNDARY_LINES.map((boundary) => (
                        <span
                          key={boundary}
                          className="absolute inset-y-0 w-px bg-white/10"
                          style={{ left: `${(boundary / 6) * 100}%` }}
                        />
                      ))}

                      <span
                        className="absolute inset-y-0 w-px bg-paper/30"
                        style={{ left: `${todayLeft}%` }}
                      />

                      {overlaps ? (
                        <span
                          className="absolute inset-y-2 rounded-full bg-amber"
                          style={{ left: `${left}%`, width: `${width}%` }}
                        />
                      ) : (
                        <span className="absolute inset-0 grid place-items-center text-[11px] text-paper/65">
                          Outside this window
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-paper/65 sm:hidden">
                      {formatDateRange(campaign.startDate, campaign.endDate)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          {hiddenCount > 0 ? (
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-paper/65">
              +{hiddenCount} more live {hiddenCount === 1 ? 'campaign' : 'campaigns'} listed
              below
            </p>
          ) : null}

          <div
            aria-hidden="true"
            className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-paper/60 sm:hidden"
          >
            <span>{formatDayMonth(windowStart)}</span>
            <span>{formatDayMonth(addDays(windowStart, 21))}</span>
            <span>{formatDayMonth(windowEnd)}</span>
          </div>
        </div>
      )}
    </section>
  )
}
