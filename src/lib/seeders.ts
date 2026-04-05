import { subDays, subMinutes } from 'date-fns'
import type {
  MetricDataPoint,
  Alert,
  WidgetConfig,
  ServiceStatusMap,
  ServiceName,
  RegionName,
  MetricType,
} from '@/types'
import { lsSet, lsHas } from './localStorage'
import { LS_KEYS } from '@/types'

const SERVICES: ServiceName[] = ['api-gateway', 'auth-service', 'payments', 'data-pipeline', 'cdn']
const REGIONS: RegionName[] = ['us-east', 'us-west', 'eu-west', 'ap-south']
const METRIC_TYPES: MetricType[] = ['latency', 'error_rate', 'throughput']

// Baseline values per metric type
const BASELINES: Record<MetricType, { base: number; jitter: number }> = {
  latency: { base: 120, jitter: 60 }, // ms
  error_rate: { base: 0.8, jitter: 1.2 }, // percent
  throughput: { base: 4200, jitter: 800 }, // req/s
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function noise(seed: number, t: number) {
  return Math.sin(seed * 1.3 + t * 0.05) * 0.5 + Math.sin(seed * 0.7 + t * 0.13) * 0.3
}

function generateMetrics(): MetricDataPoint[] {
  const now = Date.now()
  const points: MetricDataPoint[] = []

  // 7 days, 5-minute intervals = 2016 ticks per service+region+type combo
  // Limit to 1 type per service+region combo to keep localStorage size reasonable
  // ~7 days × 288 ticks × 5 services × 4 regions = 40320 points total
  // We generate all 3 metric types but only for latency at full granularity,
  // error_rate and throughput at 15-min intervals to keep size manageable.

  SERVICES.forEach((service, si) => {
    REGIONS.forEach((region, ri) => {
      METRIC_TYPES.forEach((type, ti) => {
        const intervalMin = type === 'latency' ? 5 : 15
        const totalPoints = Math.floor((7 * 24 * 60) / intervalMin)
        const { base, jitter } = BASELINES[type]
        const seed = si * 17 + ri * 7 + ti * 3

        // Inject a spike window for realism
        const spikeStart = Math.floor(totalPoints * 0.4)
        const spikeEnd = Math.floor(totalPoints * 0.45)

        for (let i = 0; i < totalPoints; i++) {
          const timestamp = subMinutes(now, (totalPoints - i) * intervalMin).getTime()
          const trend = noise(seed, i)
          let value = base + trend * jitter

          // Simulate a latency/error spike
          if (i >= spikeStart && i <= spikeEnd && (type === 'latency' || type === 'error_rate')) {
            const spikeT = (i - spikeStart) / (spikeEnd - spikeStart)
            const spike = Math.sin(spikeT * Math.PI) * (type === 'latency' ? 300 : 5)
            value = lerp(value, value + spike, 0.8)
          }

          // Throughput drops during spike
          if (i >= spikeStart && i <= spikeEnd && type === 'throughput') {
            const spikeT = (i - spikeStart) / (spikeEnd - spikeStart)
            value = value * (1 - Math.sin(spikeT * Math.PI) * 0.3)
          }

          points.push({
            timestamp,
            value: Math.max(0, Math.round(value * 100) / 100),
            service,
            region,
            type,
          })
        }
      })
    })
  })

  return points
}

const ALERT_MESSAGES: Record<string, string[]> = {
  critical: [
    'P99 latency exceeded 2000ms threshold for 5 consecutive minutes',
    'Error rate spike: 12.4% over the last 3 minutes',
    'Health check failed — service is not responding',
    'Circuit breaker opened: downstream dependency unreachable',
    'Database connection pool exhausted (0/100 connections available)',
  ],
  warning: [
    'P95 latency trending upward — currently at 850ms',
    'Error rate elevated at 2.1% (threshold: 1.5%)',
    'Memory usage at 78% — approaching limit',
    'Slow query detected: avg 1.2s over last 10 minutes',
    'Certificate expiry in 14 days',
    'Deployment rollout 60% complete — monitoring for regressions',
  ],
  info: [
    'Autoscaling event: added 2 instances in us-east',
    'Scheduled maintenance window begins in 30 minutes',
    'Config change deployed successfully',
    'Traffic shifted to new load balancer',
    'Cache warm-up completed — hit rate restored to 94%',
    'Backup completed successfully',
  ],
}

function generateAlerts(): Alert[] {
  const now = Date.now()
  const alerts: Alert[] = []

  const counts = { critical: 8, warning: 18, info: 14 }

  Object.entries(counts).forEach(([sev, count]) => {
    const severity = sev as 'critical' | 'warning' | 'info'
    const messages = ALERT_MESSAGES[severity]

    for (let i = 0; i < count; i++) {
      const service = SERVICES[Math.floor(Math.random() * SERVICES.length)]
      const region = REGIONS[Math.floor(Math.random() * REGIONS.length)]
      const message = messages[i % messages.length]
      const age = Math.random() * 7 * 24 * 60 * 60 * 1000 // within last 7 days

      alerts.push({
        id: `alert-${severity}-${i}-${service}`,
        severity,
        service,
        region,
        message,
        timestamp: Math.round(now - age),
        muted: Math.random() < 0.15,
        acknowledged: Math.random() < 0.3,
      })
    }
  })

  return alerts.sort((a, b) => b.timestamp - a.timestamp)
}

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'w-latency', type: 'latency_chart', title: 'Latency (P95)', visible: true, order: 0, span: 2 },
  { id: 'w-error', type: 'error_rate_chart', title: 'Error Rate', visible: true, order: 1, span: 1 },
  { id: 'w-throughput', type: 'throughput_chart', title: 'Throughput', visible: true, order: 2, span: 1 },
  { id: 'w-alerts', type: 'alert_feed', title: 'Live Alerts', visible: true, order: 3, span: 1 },
  { id: 'w-status', type: 'service_status', title: 'Service Status', visible: true, order: 4, span: 1 },
  { id: 'w-region', type: 'region_pie', title: 'Traffic by Region', visible: true, order: 5, span: 1 },
]

const DEFAULT_SERVICE_STATUS: ServiceStatusMap = {
  'api-gateway': 'healthy',
  'auth-service': 'healthy',
  payments: 'degraded',
  'data-pipeline': 'healthy',
  cdn: 'healthy',
}

export function seedIfNeeded(): void {
  if (lsHas(LS_KEYS.SEEDED)) return

  console.info('[seed] Seeding LocalStorage with mock data...')
  const t0 = performance.now()

  lsSet(LS_KEYS.METRICS, generateMetrics())
  lsSet(LS_KEYS.ALERTS, generateAlerts())
  lsSet(LS_KEYS.LAYOUT, DEFAULT_WIDGETS)
  lsSet(LS_KEYS.SERVICE_STATUS, DEFAULT_SERVICE_STATUS)
  lsSet(LS_KEYS.SEEDED, true)

  console.info(`[seed] Done in ${(performance.now() - t0).toFixed(0)}ms`)
}

export function resetSeed(): void {
  Object.values(LS_KEYS).forEach((k) => localStorage.removeItem(k))
}

// Re-export defaults for use in stores
export { DEFAULT_WIDGETS, DEFAULT_SERVICE_STATUS, subDays }
