import { useMemo } from 'react'
import {
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Brush,
  CartesianGrid,
  ReferenceArea,
  Legend,
} from 'recharts'
import { format } from 'date-fns'
import { useMetricSeries } from '@/hooks/useMetrics'

const SERVICE_COLORS: Record<string, string> = {
  'api-gateway': '#58a6ff',
  'auth-service': '#3fb950',
  payments: '#d29922',
  'data-pipeline': '#bc8cff',
  cdn: '#ff7b72',
}

function CustomTooltip({ active, payload, label }: {
  active?: boolean
  payload?: Array<{ name: string; value: number; color: string }>
  label?: number
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface-2 border border-surface-border rounded-lg p-3 shadow-xl text-xs">
      <p className="text-gray-400 mb-2">{label ? format(label, 'MMM d, HH:mm') : ''}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 py-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-gray-300">{p.name}:</span>
          <span className="text-gray-100 font-mono font-medium">{p.value.toFixed(1)}ms</span>
        </div>
      ))}
    </div>
  )
}

export function LatencyChart() {
  const series = useMetricSeries('latency')

  // Find spike area for ReferenceArea highlight
  const spikeArea = useMemo(() => {
    if (!series.length) return null
    let maxVal = 0
    let maxIdx = 0
    series.forEach((p, i) => {
      const vals = Object.entries(p)
        .filter(([k]) => k !== 'timestamp')
        .map(([, v]) => v as number)
      const max = Math.max(...vals)
      if (max > maxVal) { maxVal = max; maxIdx = i }
    })
    const halfWindow = Math.floor(series.length * 0.025)
    const start = Math.max(0, maxIdx - halfWindow)
    const end = Math.min(series.length - 1, maxIdx + halfWindow)
    if (maxVal < 250) return null // only highlight real spikes
    return {
      x1: series[start].timestamp as number,
      x2: series[end].timestamp as number,
    }
  }, [series])

  const serviceKeys = series.length > 0
    ? Object.keys(series[0]).filter((k) => k !== 'timestamp')
    : []

  if (!series.length) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500 text-sm">
        No latency data for selected filters
      </div>
    )
  }

  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={series} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
          <XAxis
            dataKey="timestamp"
            type="number"
            domain={['dataMin', 'dataMax']}
            scale="time"
            tickFormatter={(v) => format(v, 'HH:mm')}
            tick={{ fill: '#6e7681', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#6e7681', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${v}ms`}
            width={56}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '11px', color: '#6e7681', paddingTop: '8px' }}
          />
          {spikeArea && (
            <ReferenceArea
              x1={spikeArea.x1}
              x2={spikeArea.x2}
              fill="#f85149"
              fillOpacity={0.08}
              strokeOpacity={0}
            />
          )}
          {serviceKeys.map((svc, i) => (
            <Area
              key={svc}
              type="monotone"
              dataKey={svc}
              stroke={SERVICE_COLORS[svc] ?? '#58a6ff'}
              fill={SERVICE_COLORS[svc] ?? '#58a6ff'}
              fillOpacity={i === 0 ? 0.08 : 0}
              strokeWidth={1.5}
              dot={false}
              name={svc}
              isAnimationActive={false}
            />
          ))}
          <Brush
            dataKey="timestamp"
            height={20}
            stroke="#30363d"
            fill="#161b22"
            travellerWidth={6}
            tickFormatter={(v) => format(v, 'MMM d')}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
