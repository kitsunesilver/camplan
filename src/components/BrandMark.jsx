export default function BrandMark({ onDark = false, wordmark = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
          onDark ? 'bg-paper text-ink' : 'bg-ink text-amber'
        }`}
      >
        <span className="text-[19px] font-extrabold leading-none tracking-[-0.06em]">C</span>
        <span
          className={`absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full ${
            onDark ? 'bg-cobalt' : 'bg-amber'
          }`}
        />
      </span>
      {wordmark ? (
        <span
          className={`text-[19px] font-extrabold leading-none tracking-[-0.045em] ${
            onDark ? 'text-paper' : 'text-ink'
          }`}
        >
          Camplan
        </span>
      ) : null}
    </span>
  )
}
