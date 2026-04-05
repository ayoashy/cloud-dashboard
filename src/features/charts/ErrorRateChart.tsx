import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts'
import { format } from 'date-fns'
import { useMetricSeries } from '@/hooks/useMetrics'

const REGION_COLORS: Record<string, string> = {
  'us-east': '#58a6ff',
  'us-west': '#3fb950',
  'eu-west': '#d29922',
  'ap-south': '#bc8cff',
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
          <span className="text-gray-100 font-mono">{p.value.toFixed(2)}%</span>
        </div>
      ))}
    </div>
  )
}

export function ErrorRateChart() {
  const series = useMetricSeries('error_rate')

  const regionKeys = series.length > 0
    ? Object.keys(series[0]).filter((k) => k !== 'timestamp')
    : []

  if (!series.length) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-500 text-sm">
        No error rate data for selected filters
      </div>
    )
  }

  // Sample down to max 200 points for perf
  const sampled = series.filter((_, i) => i % Math.max(1, Math.floor(series.length / 200)) === 0)

  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={sampled} margin={{ top: 4, right: 8, bottom: 4, left: 0 }} barSize={4}>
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
            tickFormatter={(v) => `${v}%`}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '11px', color: '#6e7681', paddingTop: '8px' }} />
          {regionKeys.map((region) => (
            <Bar
              key={region}
              dataKey={region}
              stackId="a"
              fill={REGION_COLORS[region] ?? '#58a6ff'}
              name={region}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
