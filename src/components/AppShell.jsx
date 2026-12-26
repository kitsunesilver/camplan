import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Plus,
  Wallet,
} from 'lucide-react'
import BrandMark from './BrandMark'
import { getInitials, getUserName } from '../lib/user'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'spend', label: 'Spend', icon: Wallet },
]

export default function AppShell({
  user,
  activeTab,
  onTabChange,
  onNewCampaign,
  onSignOut,
  children,
}) {
  const name = getUserName(user)
  const initials = getInitials(name)

  return (
    <div className="min-h-screen bg-paper">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-full bg-amber px-4 py-2 font-bold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="on-dark sticky top-0 z-40 border-b border-white/10 bg-ink text-paper">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:h-[68px] sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={() => onTabChange('overview')}
            aria-label="Camplan — go to overview"
            className="shrink-0 rounded-xl"
          >
            <BrandMark onDark />
          </button>

          <nav aria-label="Primary" className="hidden flex-1 justify-center sm:flex">
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] p-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon
                const isActive = activeTab === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                      isActive
                        ? 'bg-paper text-ink shadow-sm'
                        : 'text-paper/65 hover:text-paper'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {item.label}
                  </button>
                )
              })}
            </div>
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:ml-0 sm:gap-1.5">
            <button
              type="button"
              onClick={onNewCampaign}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-amber px-3 text-sm font-extrabold text-ink transition-colors hover:bg-amber-soft sm:px-4"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">New campaign</span>
              <span className="sr-only md:hidden">New campaign</span>
            </button>

            <span
              aria-hidden="true"
              className="ml-1 hidden h-9 w-9 place-items-center rounded-full bg-white/10 font-mono text-[11px] font-semibold text-paper md:grid"
            >
              {initials}
            </span>
            <span className="hidden max-w-36 truncate text-sm font-semibold text-paper/85 lg:block">
              {name}
            </span>

            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="grid h-10 w-10 place-items-center rounded-full text-paper/65 transition-colors hover:bg-white/10 hover:text-paper"
            >
              <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 sm:pb-14 sm:pt-8"
      >
        {children}
      </main>

      <nav aria-label="Primary" className="safe-bottom fixed inset-x-0 z-40 px-4 sm:hidden">
        <div className="mx-auto flex max-w-sm items-center gap-1 rounded-[22px] border border-white/10 bg-ink p-1.5 text-paper shadow-modal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-bold transition-colors ${
                  isActive ? 'bg-paper text-ink' : 'text-paper/65'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {item.label}
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
