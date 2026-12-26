const DOT_STYLES = {
  Active: 'bg-cobalt',
  Draft: 'bg-muted/70',
  Paused: 'bg-amber',
  Completed: 'bg-ink',
}

export default function StatusPill({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.12em] text-ink/75 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status] ?? DOT_STYLES.Draft}`}
      />
      {status}
    </span>
  )
}
