// ─── Services & Regions ───────────────────────────────────────────────────────

export type ServiceName = 'api-gateway' | 'auth-service' | 'payments' | 'data-pipeline' | 'cdn'
export type RegionName = 'us-east' | 'us-west' | 'eu-west' | 'ap-south'
export type MetricType = 'latency' | 'error_rate' | 'throughput'
export type AlertSeverity = 'critical' | 'warning' | 'info'
export type ServiceStatus = 'healthy' | 'degraded' | 'down'
export type WidgetType =
  | 'metric_card'
  | 'latency_chart'
  | 'error_rate_chart'
  | 'throughput_chart'
  | 'alert_feed'
  | 'service_status'
  | 'region_pie'

// ─── Metrics ──────────────────────────────────────────────────────────────────

export interface MetricDataPoint {
  timestamp: number // unix ms
  value: number
  service: ServiceName
  region: RegionName
  type: MetricType
}

// ─── Alerts ───────────────────────────────────────────────────────────────────

export interface Alert {
  id: string
  severity: AlertSeverity
  service: ServiceName
  region: RegionName
  message: string
  timestamp: number
  muted: boolean
  acknowledged: boolean
}

// ─── Widget Layout ────────────────────────────────────────────────────────────

export interface WidgetConfig {
  id: string
  type: WidgetType
  title: string
  visible: boolean
  order: number
  span: 1 | 2 | 3 // grid column span
}

// ─── Filters ──────────────────────────────────────────────────────────────────

export interface FilterState {
  services: ServiceName[]
  regions: RegionName[]
  severities: AlertSeverity[]
  metricType: MetricType
  dateRange: {
    from: number // unix ms
    to: number // unix ms
  }
}

// ─── Service Status Map ───────────────────────────────────────────────────────

export type ServiceStatusMap = Record<ServiceName, ServiceStatus>

// ─── LocalStorage Keys ────────────────────────────────────────────────────────

export const LS_KEYS = {
  METRICS: 'cls_metrics',
  ALERTS: 'cls_alerts',
  LAYOUT: 'cls_layout',
  FILTERS: 'cls_filters',
  SERVICE_STATUS: 'cls_service_status',
  SEEDED: 'cls_seeded',
} as const
