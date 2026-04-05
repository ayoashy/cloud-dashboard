import { NavLink } from 'react-router-dom'
import { useAlertStore } from '@/store/alertStore'

function NavItem({
  to,
  icon,
  label,
  badge,
}: {
  to: string
  icon: React.ReactNode
  label: string
  badge?: number
}) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          isActive
            ? 'bg-brand/10 text-brand'
            : 'text-gray-400 hover:text-gray-100 hover:bg-surface-3'
        }`
      }
    >
      <span className="w-5 h-5 flex-shrink-0">{icon}</span>
      <span className="flex-1">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="text-xs bg-critical text-white rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </NavLink>
  )
}

export function Sidebar() {
  const alerts = useAlertStore((s) => s.alerts)
  const criticalCount = alerts.filter((a) => a.severity === 'critical' && !a.muted).length

  return (
    <aside className="w-56 flex-shrink-0 bg-surface-1 border-r border-surface-border flex flex-col">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-surface-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-brand flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 10L7 4L12 10" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-100">CloudLatency</div>
            <div className="text-xs text-gray-500">Monitor</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        <NavItem
          to="/"
          label="Dashboard"
          icon={
            <svg fill="none" viewBox="0 0 20 20" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z" />
            </svg>
          }
        />
        <NavItem
          to="/alerts"
          label="Alerts"
          badge={criticalCount}
          icon={
            <svg fill="none" viewBox="0 0 20 20" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 2a6 6 0 00-6 6c0 3.5-1.5 5-1.5 5h15S16 11.5 16 8a6 6 0 00-6-6zM8.5 17a1.5 1.5 0 003 0" />
            </svg>
          }
        />
        <NavItem
          to="/settings"
          label="Settings"
          icon={
            <svg fill="none" viewBox="0 0 20 20" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 13a3 3 0 100-6 3 3 0 000 6zm6.5-1.5a6.5 6.5 0 01-.4 1.5l1.7 1.3-1.5 2.6-2-.8c-.7.5-1.5.9-2.3 1.1l-.3 2.1h-3l-.3-2.1a6 6 0 01-2.3-1.1l-2 .8L2.2 14.3l1.7-1.3A6.5 6.5 0 013.5 11.5m0-3a6.5 6.5 0 01.4-1.5L2.2 5.7l1.5-2.6 2 .8C6.4 3.4 7.2 3 8 2.8L8.3.7h3l.3 2.1c.8.2 1.6.6 2.3 1.1l2-.8 1.5 2.6-1.7 1.3a6.5 6.5 0 01.4 1.5" />
            </svg>
          }
        />
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-surface-border">
        <div className="text-xs text-gray-500">v0.1.0 — Chaos Edition</div>
      </div>
    </aside>
  )
}
