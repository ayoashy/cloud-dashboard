import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MultiSelect } from './MultiSelect'
import { useFilterStore } from '@/store/filterStore'
import type { ServiceName, RegionName, AlertSeverity, MetricType } from '@/types'

const SERVICE_OPTIONS: Array<{ value: ServiceName; label: string }> = [
  { value: 'api-gateway', label: 'API Gateway' },
  { value: 'auth-service', label: 'Auth Service' },
  { value: 'payments', label: 'Payments' },
  { value: 'data-pipeline', label: 'Data Pipeline' },
  { value: 'cdn', label: 'CDN' },
]

const REGION_OPTIONS: Array<{ value: RegionName; label: string }> = [
  { value: 'us-east', label: 'US East' },
  { value: 'us-west', label: 'US West' },
  { value: 'eu-west', label: 'EU West' },
  { value: 'ap-south', label: 'AP South' },
]

const SEVERITY_OPTIONS: Array<{ value: AlertSeverity; label: string }> = [
  { value: 'critical', label: 'Critical' },
  { value: 'warning', label: 'Warning' },
  { value: 'info', label: 'Info' },
]

const METRIC_OPTIONS: Array<{ value: MetricType; label: string }> = [
  { value: 'latency', label: 'Latency' },
  { value: 'error_rate', label: 'Error Rate' },
  { value: 'throughput', label: 'Throughput' },
]

export function FilterBar() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { filters, setServices, setRegions, setSeverities, setMetricType, resetFilters } =
    useFilterStore()

  // Hydrate from URL on mount
  useEffect(() => {
    const services = searchParams.get('service')?.split(',').filter(Boolean) as ServiceName[] | undefined
    const regions = searchParams.get('region')?.split(',').filter(Boolean) as RegionName[] | undefined
    const severities = searchParams.get('severity')?.split(',').filter(Boolean) as AlertSeverity[] | undefined
    const metric = searchParams.get('metric') as MetricType | null

    if (services?.length) setServices(services)
    if (regions?.length) setRegions(regions)
    if (severities?.length) setSeverities(severities)
    if (metric) setMetricType(metric)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync filter changes → URL
  function updateUrl(patch: Partial<typeof filters>) {
    const next = { ...filters, ...patch }
    const params: Record<string, string> = {}
    if (next.services.length) params.service = next.services.join(',')
    if (next.regions.length) params.region = next.regions.join(',')
    if (next.severities.length) params.severity = next.severities.join(',')
    if (next.metricType !== 'latency') params.metric = next.metricType
    setSearchParams(params, { replace: true })
  }

  const activeCount =
    filters.services.length + filters.regions.length + filters.severities.length

  return (
    <div className="card p-3 space-y-3">
      <div className="flex flex-wrap items-end gap-4">
        <MultiSelect
          label="Services"
          options={SERVICE_OPTIONS}
          selected={filters.services}
          onChange={(v) => { setServices(v); updateUrl({ services: v }) }}
        />
        <MultiSelect
          label="Regions"
          options={REGION_OPTIONS}
          selected={filters.regions}
          onChange={(v) => { setRegions(v); updateUrl({ regions: v }) }}
        />
        <MultiSelect
          label="Severity"
          options={SEVERITY_OPTIONS}
          selected={filters.severities}
          onChange={(v) => { setSeverities(v); updateUrl({ severities: v }) }}
        />

        <div>
          <div className="text-xs text-gray-500 mb-1">Metric</div>
          <div className="flex gap-1">
            {METRIC_OPTIONS.map((m) => (
              <button
                key={m.value}
                onClick={() => { setMetricType(m.value); updateUrl({ metricType: m.value }) }}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  filters.metricType === m.value
                    ? 'bg-brand/10 border-brand/50 text-brand'
                    : 'bg-surface-2 border-surface-border text-gray-400 hover:text-gray-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {activeCount > 0 && (
          <button
            onClick={() => { resetFilters(); setSearchParams({}, { replace: true }) }}
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors self-end pb-1.5"
          >
            Clear all ({activeCount})
          </button>
        )}
      </div>

      {/* Active filter pills */}
      {activeCount > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {filters.services.map((s) => (
            <FilterPill key={s} label={SERVICE_OPTIONS.find((o) => o.value === s)?.label ?? s} onRemove={() => { setServices(filters.services.filter((x) => x !== s)); updateUrl({ services: filters.services.filter((x) => x !== s) }) }} />
          ))}
          {filters.regions.map((r) => (
            <FilterPill key={r} label={REGION_OPTIONS.find((o) => o.value === r)?.label ?? r} onRemove={() => { setRegions(filters.regions.filter((x) => x !== r)); updateUrl({ regions: filters.regions.filter((x) => x !== r) }) }} />
          ))}
          {filters.severities.map((sev) => (
            <FilterPill key={sev} label={sev} onRemove={() => { setSeverities(filters.severities.filter((x) => x !== sev)); updateUrl({ severities: filters.severities.filter((x) => x !== sev) }) }} />
          ))}
        </div>
      )}
    </div>
  )
}

function FilterPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="flex items-center gap-1 bg-brand/10 border border-brand/30 text-brand text-xs rounded-full px-2 py-0.5">
      {label}
      <button onClick={onRemove} className="hover:text-white transition-colors ml-0.5">
        <svg viewBox="0 0 12 12" width="10" height="10" stroke="currentColor" strokeWidth="1.5" fill="none">
          <path d="M2 2l8 8M10 2l-8 8" strokeLinecap="round" />
        </svg>
      </button>
    </span>
  )
}
