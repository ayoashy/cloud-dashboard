import { formatDistanceToNow } from 'date-fns'
import { useMuteAlert } from '@/hooks/useAlerts'
import type { Alert, AlertSeverity } from '@/types'

const SEVERITY_CONFIG: Record<AlertSeverity, { badge: string; border: string }> = {
  critical: { badge: 'bg-critical/20 text-critical border-critical/30', border: 'border-l-critical' },
  warning: { badge: 'bg-warning/20 text-warning border-warning/30', border: 'border-l-warning' },
  info: { badge: 'bg-info/20 text-info border-info/30', border: 'border-l-info' },
}

export function AlertRow({ alert, compact = false }: { alert: Alert; compact?: boolean }) {
  const { mutate: toggleMute, isPending } = useMuteAlert()
  const cfg = SEVERITY_CONFIG[alert.severity]

  return (
    <div
      className={`flex gap-3 items-start p-3 rounded-md border-l-2 bg-surface-2 border border-surface-border transition-opacity ${cfg.border} ${alert.muted ? 'opacity-40' : ''} ${compact ? 'py-2' : ''}`}
    >
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-semibold uppercase px-1.5 py-0.5 rounded border ${cfg.badge}`}>
            {alert.severity}
          </span>
          <span className="text-xs text-gray-500 font-mono">{alert.service}</span>
          <span className="text-xs text-gray-600">·</span>
          <span className="text-xs text-gray-600">{alert.region}</span>
        </div>
        <p className={`text-sm text-gray-200 leading-snug ${compact ? 'truncate' : ''}`}>
          {alert.message}
        </p>
        <p className="text-xs text-gray-500">
          {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
          {alert.acknowledged && <span className="ml-2 text-success">· acknowledged</span>}
        </p>
      </div>

      <button
        onClick={() => toggleMute({ id: alert.id, muted: !alert.muted })}
        disabled={isPending}
        title={alert.muted ? 'Unmute alert' : 'Mute alert'}
        className={`flex-shrink-0 mt-0.5 min-w-[44px] min-h-[36px] px-2 py-1 rounded text-xs font-medium border transition-colors disabled:opacity-50 ${
          alert.muted
            ? 'border-surface-border text-gray-400 hover:text-gray-100 hover:border-gray-500'
            : 'border-surface-border text-gray-400 hover:text-critical hover:border-critical/50'
        }`}
      >
        {isPending ? (
          <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="30 70" />
          </svg>
        ) : alert.muted ? (
          'Unmute'
        ) : (
          'Mute'
        )}
      </button>
    </div>
  )
}
