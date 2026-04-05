import { useState } from 'react'
import { useAlerts } from '@/hooks/useAlerts'
import { AlertRow } from './AlertRow'
import type { AlertSeverity } from '@/types'

const PAGE_SIZE = 20

export function AlertList() {
  const alerts = useAlerts()
  const [showMuted, setShowMuted] = useState(false)
  const [page, setPage] = useState(1)

  const visible = alerts.filter((a) => showMuted || !a.muted)
  const paged = visible.slice(0, page * PAGE_SIZE)
  const hasMore = paged.length < visible.length

  const counts: Record<AlertSeverity, number> = {
    critical: alerts.filter((a) => a.severity === 'critical' && !a.muted).length,
    warning: alerts.filter((a) => a.severity === 'warning' && !a.muted).length,
    info: alerts.filter((a) => a.severity === 'info' && !a.muted).length,
  }

  return (
    <div className="space-y-3">
      {/* Summary bar */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex gap-3 text-xs">
          <span className="text-critical font-medium">{counts.critical} critical</span>
          <span className="text-warning">{counts.warning} warning</span>
          <span className="text-info">{counts.info} info</span>
        </div>
        <div className="flex-1" />
        <label className="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showMuted}
            onChange={(e) => setShowMuted(e.target.checked)}
            className="rounded border-surface-border bg-surface-2"
          />
          Show muted
        </label>
      </div>

      {/* Alert rows */}
      {paged.length === 0 ? (
        <div className="text-center py-16 text-gray-500 text-sm">
          No alerts matching current filters
        </div>
      ) : (
        <div className="space-y-2 animate-fade-in">
          {paged.map((alert) => (
            <AlertRow key={alert.id} alert={alert} />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="text-center pt-2">
          <button
            onClick={() => setPage((p) => p + 1)}
            className="text-xs text-gray-400 hover:text-gray-100 transition-colors px-4 py-2 rounded-md border border-surface-border hover:border-gray-500"
          >
            Load more ({visible.length - paged.length} remaining)
          </button>
        </div>
      )}
    </div>
  )
}

/** Compact version for widget embed */
export function AlertFeedWidget() {
  const alerts = useAlerts()
  const active = alerts.filter((a) => !a.muted).slice(0, 5)

  return (
    <div className="space-y-2">
      {active.length === 0 ? (
        <p className="text-xs text-gray-500 text-center py-4">All quiet — no active alerts</p>
      ) : (
        active.map((a) => <AlertRow key={a.id} alert={a} compact />)
      )}
    </div>
  )
}
