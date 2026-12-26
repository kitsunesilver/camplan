import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

export default function Modal({
  open,
  onClose,
  labelledBy,
  size = 'md',
  dismissible = true,
  initialFocusRef,
  children,
}) {
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const dismissibleRef = useRef(dismissible)

  useEffect(() => {
    onCloseRef.current = onClose
    dismissibleRef.current = dismissible
  })

  useEffect(() => {
    if (!open) return undefined

    const panel = panelRef.current
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    const appRoot = document.getElementById('root')
    document.body.style.overflow = 'hidden'
    appRoot?.setAttribute('inert', '')

    const frame = requestAnimationFrame(() => {
      if (!panel) return
      const preferred = initialFocusRef?.current
      if (preferred && panel.contains(preferred)) {
        preferred.focus()
        return
      }
      const focusable = panel.querySelector(FOCUSABLE_SELECTOR)
      if (focusable) focusable.focus()
      else panel.focus()
    })

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        if (dismissibleRef.current) {
          event.preventDefault()
          onCloseRef.current?.()
        }
        return
      }

      if (event.key !== 'Tab' || !panel) return

      const focusables = Array.from(
        panel.querySelectorAll(FOCUSABLE_SELECTOR),
      ).filter((element) => element.offsetParent !== null)

      if (focusables.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }

      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (
        event.shiftKey &&
        (document.activeElement === first || !panel.contains(document.activeElement))
      ) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      appRoot?.removeAttribute('inert')
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
    // initialFocusRef is intentionally read only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        aria-hidden="true"
        onClick={() => {
          if (dismissibleRef.current) onCloseRef.current?.()
        }}
        className="animate-fade absolute inset-0 bg-ink/60 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={`animate-modal relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-surface shadow-modal outline-none sm:max-h-[88dvh] sm:rounded-3xl ${
          size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-xl'
        }`}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}
