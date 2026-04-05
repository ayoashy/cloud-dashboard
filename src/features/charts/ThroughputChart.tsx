import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { format } from 'date-fns'
import { useMetricSeries } from '@/hooks/useMetrics'

function CustomTooltip({ active, payload, label }: {
  active?: boolean
  payload?: Array<{ name: string; value: number; color: string }>
  label?: number
}) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((s, p) => s + (p.value ?? 0), 0)
  return (
    <div className="bg-surface-2 border border-surface-border rounded-lg p-3 shadow-xl text-xs">
      <p className="text-gray-400 mb-2">{label ? format(label, 'MMM d, HH:mm') : ''}</p>
      <p className="text-gray-100 font-mono font-medium mb-1">{total.toFixed(0)} req/s total</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 py-0.5 text-gray-400">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span>{p.name}: <span className="font-mono">{p.value?.toFixed(0)}</span></span>
        </div>
      ))}
    </div>
  )
}

const SERVICE_COLORS: Record<string, string> = {
  'api-gateway': '#58a6ff',
  'auth-service': '#3fb950',
  payments: '#d29922',
  'data-pipeline': '#bc8cff',
  cdn: '#ff7b72',
}

export function ThroughputChart() {
  const series = useMetricSeries('throughput')

  const serviceKeys = series.length > 0
    ? Object.keys(series[0]).filter((k) => k !== 'timestamp')
    : []

  if (!series.length) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-500 text-sm">
        No throughput data for selected filters
      </div>
    )
  }

  const sampled = series.filter((_, idx) => idx % Math.max(1, Math.floor(series.length / 200)) === 0)

  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={sampled} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#30363d" vertical={false} />
          <XAxis
            dataKey="timestamp"
            type="number"
            domain={['dataMin', 'dataMax']}
            scale="time"
            tickFormatter={(v) => format(v, 'MMM d')}
            tick={{ fill: '#6e7681', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#6e7681', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${(v / 1000).toFixed(1)}k`}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} />
          {serviceKeys.map((svc) => (
            <Area
              key={svc}
              type="monotone"
              dataKey={svc}
              stackId="1"
              stroke={SERVICE_COLORS[svc] ?? '#58a6ff'}
              fill={SERVICE_COLORS[svc] ?? '#58a6ff'}
              fillOpacity={0.15}
              strokeWidth={1.5}
              name={svc}
              isAnimationActive={false}
            />
          ))
          }
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
