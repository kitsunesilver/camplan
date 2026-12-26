import { getSpendSnapshot } from '../../lib/campaigns'
import { formatCurrency } from '../../lib/dates'

export default function SpendMeter({
  budget,
  actual,
  size = 'md',
  className = '',
}) {
  const snapshot = getSpendSnapshot(budget, actual)
  const label = snapshot.hasBudget
    ? `${formatCurrency(snapshot.actual)} spent of ${formatCurrency(snapshot.planned)} planned, ${snapshot.pct}% used`
    : `${formatCurrency(snapshot.actual)} spent with no planned budget`

  return (
    <div
      role="img"
      aria-label={label}
      className={`overflow-hidden rounded-full bg-ink/10 ${
        size === 'lg' ? 'h-3' : 'h-2'
      } ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${
          snapshot.over ? 'bg-rose' : 'bg-cobalt'
        }`}
        style={{ width: `${snapshot.cappedPct}%` }}
      />
    </div>
  )
}
