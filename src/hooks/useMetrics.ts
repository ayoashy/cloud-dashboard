import { useMemo } from 'react'
import { useMetricStore } from '@/store/metricStore'
import { useFilterStore } from '@/store/filterStore'
import type { MetricDataPoint, MetricType } from '@/types'

export function useMetrics(overrideType?: MetricType): MetricDataPoint[] {
  const metrics = useMetricStore((s) => s.metrics)
  const filters = useFilterStore((s) => s.filters)

  return useMemo(() => {
    const type = overrideType ?? filters.metricType
    return metrics.filter((m) => {
      if (m.type !== type) return false
      if (filters.services.length > 0 && !filters.services.includes(m.service)) return false
      if (filters.regions.length > 0 && !filters.regions.includes(m.region)) return false
      if (m.timestamp < filters.dateRange.from || m.timestamp > filters.dateRange.to) return false
      return true
    })
  }, [metrics, filters, overrideType])
}

/** Aggregated series: { timestamp, [service]: avg_value } for charting */
export function useMetricSeries(overrideType?: MetricType) {
  const points = useMetrics(overrideType)
  const filters = useFilterStore((s) => s.filters)

  return useMemo(() => {
    // Group by timestamp bucket (round to nearest 5 min)
    const BUCKET = 5 * 60 * 1000
    const buckets = new Map<number, Map<string, number[]>>()

    points.forEach((p) => {
      const t = Math.floor(p.timestamp / BUCKET) * BUCKET
      if (!buckets.has(t)) buckets.set(t, new Map())
      const byService = buckets.get(t)!
      if (!byService.has(p.service)) byService.set(p.service, [])
      byService.get(p.service)!.push(p.value)
    })

    const series: Record<string, number | string>[] = []
    buckets.forEach((byService, t) => {
      const entry: Record<string, number | string> = { timestamp: t }
      byService.forEach((vals, svc) => {
        entry[svc] = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100
      })
      series.push(entry)
    })

    return series.sort((a, b) => (a.timestamp as number) - (b.timestamp as number))
  }, [points, filters])
}
