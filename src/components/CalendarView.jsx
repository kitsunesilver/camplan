import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Flag,
  Plus,
  Rocket,
} from 'lucide-react'
import PageHeader from './PageHeader'
import { buildCalendarEvents } from '../lib/campaigns'
import {
  formatFullDate,
  formatLongMonth,
  getMonthMatrix,
  parseISODate,
  toISODate,
  todayISO,
} from '../lib/dates'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function eventDotClass(event) {
  if (event.kind === 'launch') return 'bg-amber'
  if (event.kind === 'wrap') return 'bg-ink'
  return event.done ? 'bg-muted/50' : 'bg-cobalt'
}

function eventKindLabel(event) {
  if (event.kind === 'launch') return 'Campaign launch'
  if (event.kind === 'wrap') return 'Campaign wrap-up'
  return event.done ? 'Completed task' : 'Task due'
}

function eventAccessibleLabel(event) {
  if (event.kind === 'launch') return `Campaign launch: ${event.campaignName}`
  if (event.kind === 'wrap') return `Campaign wrap-up: ${event.campaignName}`
  return `${event.done ? 'Completed task' : 'Task due'}: ${event.title} for ${event.campaignName}`
}

function MonthEventChip({ event, onSelectCampaign }) {
  const label =
    event.kind === 'task'
      ? event.title
      : `${event.kind === 'launch' ? 'Launch' : 'Wrap'} · ${event.campaignName}`

  return (
    <button
      type="button"
      onClick={() => onSelectCampaign(event.campaignId)}
      aria-label={eventAccessibleLabel(event)}
      title={eventAccessibleLabel(event)}
      className={`flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-left text-[10px] font-semibold leading-tight transition-colors hover:bg-paper ${
        event.done ? 'text-muted' : 'text-ink/75'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${eventDotClass(event)}`}
      />
      <span className={`truncate ${event.done ? 'line-through' : ''}`}>{label}</span>
    </button>
  )
}

function AgendaRow({ event, onSelectCampaign }) {
  const Icon =
    event.kind === 'launch'
      ? Rocket
      : event.kind === 'wrap'
        ? Flag
        : event.done
          ? CheckCircle2
          : Circle

  const tone =
    event.kind === 'launch'
      ? 'bg-amber-soft text-ink'
      : event.kind === 'wrap'
        ? 'bg-ink text-paper'
        : event.done
          ? 'bg-paper text-muted'
          : 'bg-cobalt/10 text-cobalt'

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelectCampaign(event.campaignId)}
        className="group flex w-full items-start gap-3 py-3.5 text-left"
      >
        <span
          aria-hidden="true"
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span
            className="block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted"
          >
            {eventKindLabel(event)}
          </span>
          <span
            className={`mt-0.5 block text-[15px] font-bold leading-snug transition-colors group-hover:text-cobalt ${
              event.done ? 'text-muted line-through' : 'text-ink'
            }`}
          >
            {event.kind === 'task' ? event.title : event.campaignName}
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-muted">
            {event.context}
          </span>
        </span>
        <ChevronRight
          aria-hidden="true"
          className="mt-2 h-4 w-4 shrink-0 text-muted/50 transition-colors group-hover:text-cobalt"
        />
      </button>
    </li>
  )
}

function LegendItem({ dotClass, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dotClass}`} />
      {label}
    </span>
  )
}

export default function CalendarView({ campaigns, onSelectCampaign, onNewCampaign }) {
  const today = todayISO()
  const todayDate = parseISODate(today)

  const [cursor, setCursor] = useState({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth(),
  })
  const [selectedDate, setSelectedDate] = useState(today)

  const monthLabel = formatLongMonth(new Date(cursor.year, cursor.month, 1))
  const days = useMemo(
    () => getMonthMatrix(cursor.year, cursor.month),
    [cursor],
  )
  const eventsByDate = useMemo(() => buildCalendarEvents(campaigns), [campaigns])
  const selectedEvents = eventsByDate.get(selectedDate) ?? []

  const isTodayView =
    cursor.year === todayDate.getFullYear() &&
    cursor.month === todayDate.getMonth() &&
    selectedDate === today

  function changeMonth(delta) {
    const next = new Date(cursor.year, cursor.month + delta, 1)
    setCursor({ year: next.getFullYear(), month: next.getMonth() })
    const isCurrent =
      next.getFullYear() === todayDate.getFullYear() &&
      next.getMonth() === todayDate.getMonth()
    setSelectedDate(isCurrent ? today : toISODate(next))
  }

  function goToToday() {
    setCursor({ year: todayDate.getFullYear(), month: todayDate.getMonth() })
    setSelectedDate(today)
  }

  return (
    <div className="animate-rise flex flex-col gap-6">
      <PageHeader
        eyebrow="Schedule"
        title="Campaign calendar"
        description="Launches, wrap-ups and task deadlines on one shared timeline."
      />

      {campaigns.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-line bg-surface px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-extrabold tracking-[-0.01em] text-ink">
              Your calendar is wide open.
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Create a campaign to add its launch, wrap-up and task deadlines here.
            </p>
          </div>
          <button
            type="button"
            onClick={onNewCampaign}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-bold text-paper transition-colors hover:bg-ink-soft"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New campaign
          </button>
        </div>
      ) : null}

      <section
        aria-labelledby="calendar-month-heading"
        className="overflow-hidden rounded-3xl border border-line bg-surface"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:p-5">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
              Month view
            </p>
            <h2
              id="calendar-month-heading"
              className="mt-1 text-lg font-extrabold tracking-[-0.025em] text-ink sm:text-2xl"
            >
              {monthLabel}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-full border border-line bg-paper p-1">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="grid h-10 w-10 place-items-center rounded-full text-ink/70 transition-colors hover:bg-surface hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goToToday}
              disabled={isTodayView}
              className="h-10 rounded-full px-3.5 text-xs font-bold text-ink/75 transition-colors hover:bg-surface hover:text-ink disabled:text-muted/55 disabled:hover:bg-transparent"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="grid h-10 w-10 place-items-center rounded-full text-ink/70 transition-colors hover:bg-surface hover:text-ink"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-line bg-paper/50 px-4 py-2.5 sm:px-5">
          <LegendItem dotClass="bg-amber" label="Campaign launch" />
          <LegendItem dotClass="bg-ink" label="Wrap-up" />
          <LegendItem dotClass="bg-cobalt" label="Task due" />
        </div>

        <div
          aria-hidden="true"
          className="grid grid-cols-7 border-b border-line bg-paper/50"
        >
          {WEEKDAYS.map((weekday) => (
            <span
              key={weekday}
              className="px-1 py-2 text-center font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted"
            >
              {weekday}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const isToday = day.iso === today
            const isSelected = day.iso === selectedDate
            const dayEvents = day.inMonth ? eventsByDate.get(day.iso) ?? [] : []
            const isLastColumn = index % 7 === 6
            const isLastRow = index >= days.length - 7

            return (
              <div
                key={day.iso}
                className={`relative min-h-[62px] border-b border-r border-line p-0.5 md:min-h-[118px] md:p-2 ${
                  isLastColumn ? 'border-r-0' : ''
                } ${isLastRow ? 'border-b-0' : ''} ${
                  day.inMonth ? '' : 'bg-paper/50'
                } ${isSelected ? 'bg-cobalt/[0.04]' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedDate(day.iso)}
                  aria-label={`Show ${formatFullDate(day.iso)}`}
                  aria-pressed={isSelected}
                  className={`relative z-10 mx-auto grid h-9 w-9 place-items-center rounded-full font-mono text-[11px] font-medium transition-colors md:mx-0 md:h-8 md:w-8 md:text-xs ${
                    isToday
                      ? 'bg-ink text-paper hover:bg-ink-soft'
                      : isSelected
                        ? 'bg-cobalt text-surface'
                        : day.inMonth
                          ? 'text-ink/80 hover:bg-ink/[0.06]'
                          : 'text-muted hover:bg-ink/[0.04]'
                  }`}
                >
                  {day.day}
                </button>

                {dayEvents.length > 0 ? (
                  <>
                    <div className="mt-1 hidden flex-col gap-0.5 md:flex">
                      {dayEvents.slice(0, 2).map((event) => (
                        <MonthEventChip
                          key={event.id}
                          event={event}
                          onSelectCampaign={onSelectCampaign}
                        />
                      ))}
                      {dayEvents.length > 2 ? (
                        <span className="px-1.5 font-mono text-[10px] text-muted">
                          +{dayEvents.length - 2} more
                        </span>
                      ) : null}
                    </div>

                    <div
                      aria-hidden="true"
                      className="mt-0.5 flex items-center justify-center gap-1 md:hidden"
                    >
                      {dayEvents.slice(0, 3).map((event) => (
                        <span
                          key={event.id}
                          className={`h-1.5 w-1.5 rounded-full ${eventDotClass(event)}`}
                        />
                      ))}
                      {dayEvents.length > 3 ? (
                        <span className="font-mono text-[9px] leading-none text-muted">
                          +{dayEvents.length - 3}
                        </span>
                      ) : null}
                    </div>
                  </>
                ) : null}
              </div>
            )
          })}
        </div>
      </section>

      <section
        aria-labelledby="agenda-heading"
        className="rounded-3xl border border-line bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
              Day agenda
            </p>
            <h2
              id="agenda-heading"
              className="mt-1 text-lg font-extrabold tracking-[-0.02em] text-ink sm:text-xl"
            >
              {formatFullDate(selectedDate)}
            </h2>
          </div>
          <span className="rounded-full border border-line bg-paper px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
            {selectedEvents.length} {selectedEvents.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {selectedEvents.length > 0 ? (
          <ul className="mt-3 divide-y divide-line">
            {selectedEvents.map((event) => (
              <AgendaRow
                key={event.id}
                event={event}
                onSelectCampaign={onSelectCampaign}
              />
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-line px-4 py-8 text-center">
            <p className="text-sm leading-relaxed text-muted">
              {campaigns.length === 0
                ? 'No campaigns yet. Create one to start filling your calendar.'
                : 'Nothing scheduled on this day. Pick another date to see what is coming up.'}
            </p>
            {campaigns.length === 0 ? (
              <button
                type="button"
                onClick={onNewCampaign}
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-bold text-paper transition-colors hover:bg-ink-soft"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                New campaign
              </button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  )
}
