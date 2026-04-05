import { useMemo } from 'react'
import { LineChart, Line, ResponsiveContainer } from 'recharts'
import { useMetricStore } from '@/store/metricStore'
import { useFilterStore } from '@/store/filterStore'
import type { MetricType } from '@/types'

const METRIC_CONFIG: Record<MetricType, { label: string; unit: string; goodLow: boolean }> = {
  latency: { label: 'Avg Latency (P95)', unit: 'ms', goodLow: true },
  error_rate: { label: 'Error Rate', unit: '%', goodLow: true },
  throughput: { label: 'Throughput', unit: 'req/s', goodLow: false },
}

export function MetricCard({ type }: { type: MetricType }) {
  const metrics = useMetricStore((s) => s.metrics)
  const filters = useFilterStore((s) => s.filters)
  const cfg = METRIC_CONFIG[type]

  const { current, prev, sparkData } = useMemo(() => {
    const filtered = metrics.filter(
      (m) =>
        m.type === type &&
        (filters.services.length === 0 || filters.services.includes(m.service)) &&
        (filters.regions.length === 0 || filters.regions.includes(m.region))
    )

    if (!filtered.length) return { current: 0, prev: 0, sparkData: [] }

    const sorted = [...filtered].sort((a, b) => a.timestamp - b.timestamp)
    const BUCKET = 15 * 60 * 1000
    const buckets = new Map<number, number[]>()
    sorted.forEach((p) => {
      const t = Math.floor(p.timestamp / BUCKET) * BUCKET
      if (!buckets.has(t)) buckets.set(t, [])
      buckets.get(t)!.push(p.value)
    })

    const series = Array.from(buckets.entries())
      .sort(([a], [b]) => a - b)
      .map(([t, vals]) => ({
        t,
        v: vals.reduce((a, b) => a + b, 0) / vals.length,
      }))
      .slice(-48) // last 12 hours at 15min buckets

    const sparkData = series.map((p) => ({ v: p.v }))
    const current = series[series.length - 1]?.v ?? 0
    const prev = series[series.length - 13]?.v ?? current // ~3h ago

    return { current, prev, sparkData }
  }, [metrics, filters, type])

  const delta = prev === 0 ? 0 : ((current - prev) / prev) * 100
  const isGood = cfg.goodLow ? delta <= 0 : delta >= 0
  const deltaColor = delta === 0 ? 'text-gray-500' : isGood ? 'text-success' : 'text-critical'
  const trendColor = isGood ? '#3fb950' : '#f85149'

  const display =
    type === 'throughput'
      ? current >= 1000
        ? `${(current / 1000).toFixed(1)}k`
        : current.toFixed(0)
      : type === 'error_rate'
      ? current.toFixed(2)
      : current.toFixed(0)

  return (
    <div className="flex flex-col gap-1 h-full">
      <div className="text-xs text-gray-500">{cfg.label}</div>
      <div className="flex items-end justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-gray-100 font-mono">{display}</span>
          <span className="text-xs text-gray-500">{cfg.unit}</span>
        </div>
        {delta !== 0 && (
          <span className={`text-xs font-medium ${deltaColor}`}>
            {delta > 0 ? '↑' : '↓'} {Math.abs(delta).toFixed(1)}%
          </span>
        )}
      </div>
      {sparkData.length > 4 && (
        <div className="h-10 mt-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={trendColor}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
