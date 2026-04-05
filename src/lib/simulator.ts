import type { MetricDataPoint, Alert, ServiceName, RegionName, MetricType, ServiceStatus } from '@/types'
import { useMetricStore } from '@/store/metricStore'
import { useAlertStore } from '@/store/alertStore'

const SERVICES: ServiceName[] = ['api-gateway', 'auth-service', 'payments', 'data-pipeline', 'cdn']
const REGIONS: RegionName[] = ['us-east', 'us-west', 'eu-west', 'ap-south']
const METRIC_TYPES: MetricType[] = ['latency', 'error_rate', 'throughput']
const STATUSES: ServiceStatus[] = ['healthy', 'healthy', 'healthy', 'degraded', 'down']

const ALERT_TEMPLATES = [
  { severity: 'critical' as const, message: 'Sudden latency spike detected — P99 exceeded 3s' },
  { severity: 'warning' as const, message: 'Error rate climbing — currently at 2.8%' },
  { severity: 'info' as const, message: 'Autoscaling triggered — spinning up 2 new instances' },
]

let intervals: ReturnType<typeof setInterval>[] = []

function randBetween(min: number, max: number) {
  return min + Math.random() * (max - min)
}

function generatePoint(type: MetricType): number {
  switch (type) {
    case 'latency': return Math.round(randBetween(60, 300))
    case 'error_rate': return Math.round(randBetween(0.1, 3.5) * 100) / 100
    case 'throughput': return Math.round(randBetween(3000, 6000))
  }
}

export function startSimulation() {
  stopSimulation()

  // Every 10s: new metric data point for each service × region × type
  const metricsInterval = setInterval(() => {
    const { liveMode } = useMetricStore.getState()
    if (!liveMode) return

    const points: MetricDataPoint[] = []
    const now = Date.now()
    SERVICES.forEach((service) => {
      REGIONS.forEach((region) => {
        METRIC_TYPES.forEach((type) => {
          points.push({ timestamp: now, value: generatePoint(type), service, region, type })
        })
      })
    })
    useMetricStore.getState().appendMetrics(points)
  }, 10_000)

  // Every 30s: 15% chance of a new alert
  const alertInterval = setInterval(() => {
    const { liveMode } = useMetricStore.getState()
    if (!liveMode || Math.random() > 0.15) return

    const template = ALERT_TEMPLATES[Math.floor(Math.random() * ALERT_TEMPLATES.length)]
    const newAlert: Alert = {
      id: `live-alert-${Date.now()}`,
      severity: template.severity,
      service: SERVICES[Math.floor(Math.random() * SERVICES.length)],
      region: REGIONS[Math.floor(Math.random() * REGIONS.length)],
      message: template.message,
      timestamp: Date.now(),
      muted: false,
      acknowledged: false,
    }
    useAlertStore.getState().addAlert(newAlert)
  }, 30_000)

  // Every 60s: randomly shift one service status
  const statusInterval = setInterval(() => {
    const { liveMode } = useMetricStore.getState()
    if (!liveMode) return

    const current = { ...useAlertStore.getState().serviceStatus }
    const service = SERVICES[Math.floor(Math.random() * SERVICES.length)]
    current[service] = STATUSES[Math.floor(Math.random() * STATUSES.length)]
    useAlertStore.getState().setServiceStatus(current)
  }, 60_000)

  intervals = [metricsInterval, alertInterval, statusInterval]
}

export function stopSimulation() {
  intervals.forEach(clearInterval)
  intervals = []
}
