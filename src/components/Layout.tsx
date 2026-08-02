import { NavLink, Outlet } from 'react-router-dom'
import { CalendarCheck2, Dumbbell, LayoutDashboard, Salad, Scale, Settings } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Übersicht', icon: LayoutDashboard, end: true },
  { to: '/ernaehrung', label: 'Ernährung', icon: Salad, end: false },
  { to: '/sport', label: 'Sport', icon: Dumbbell, end: false },
  { to: '/koerper', label: 'Körper', icon: Scale, end: false },
  { to: '/tagesplan', label: 'Tagesplan', icon: CalendarCheck2, end: false },
  { to: '/einstellungen', label: 'Einstellungen', icon: Settings, end: false },
]

export default function Layout() {
  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <nav className="hidden md:flex md:w-56 md:shrink-0 md:flex-col md:border-r md:border-[var(--color-border)] md:bg-[var(--color-surface)] md:p-4">
        <div className="mb-6 px-2 text-lg font-semibold">Mattis Fitness</div>
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                      : 'text-[var(--color-text-muted)] hover:bg-[var(--color-bg)]'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main className="flex-1 overflow-y-auto pb-20 md:pb-8">
        <div className="mx-auto w-full max-w-3xl px-4 py-6">
          <Outlet />
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-[var(--color-border)] bg-[var(--color-surface)] md:hidden">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
                isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
              }`
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
