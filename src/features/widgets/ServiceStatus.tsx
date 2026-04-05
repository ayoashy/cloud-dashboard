import { useAlertStore } from '@/store/alertStore'
import type { ServiceName, ServiceStatus } from '@/types'

const SERVICE_LABELS: Record<ServiceName, string> = {
  'api-gateway': 'API Gateway',
  'auth-service': 'Auth Service',
  payments: 'Payments',
  'data-pipeline': 'Data Pipeline',
  cdn: 'CDN',
}

const STATUS_CONFIG: Record<ServiceStatus, { color: string; bg: string; dot: string; label: string }> = {
  healthy: { color: 'text-success', bg: 'bg-success/10', dot: 'bg-success', label: 'Healthy' },
  degraded: { color: 'text-warning', bg: 'bg-warning/10', dot: 'bg-warning', label: 'Degraded' },
  down: { color: 'text-critical', bg: 'bg-critical/10', dot: 'bg-critical', label: 'Down' },
}

export function ServiceStatus() {
  const serviceStatus = useAlertStore((s) => s.serviceStatus)

  return (
    <div className="space-y-2">
      {(Object.entries(serviceStatus) as [ServiceName, ServiceStatus][]).map(([service, status]) => {
        const cfg = STATUS_CONFIG[status]
        return (
          <div key={service} className="flex items-center gap-2">
            <span className={`relative flex h-2 w-2 flex-shrink-0`}>
              {status === 'healthy' && (
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${cfg.dot} opacity-50`} />
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${cfg.dot}`} />
            </span>
            <span className="text-sm text-gray-300 flex-1">{SERVICE_LABELS[service]}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${cfg.color} ${cfg.bg}`}>
              {cfg.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}
