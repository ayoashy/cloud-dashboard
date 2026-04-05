import { useMemo, useState, useCallback } from 'react'
import type React from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Sector } from 'recharts'
import { useMetricStore } from '@/store/metricStore'
import { useFilterStore } from '@/store/filterStore'
import type { RegionName } from '@/types'

const COLORS: Record<RegionName, string> = {
  'us-east': '#58a6ff',
  'us-west': '#3fb950',
  'eu-west': '#d29922',
  'ap-south': '#bc8cff',
}

interface ActiveShapeProps {
  cx: number
  cy: number
  innerRadius: number
  outerRadius: number
  startAngle: number
  endAngle: number
  fill: string
  payload: { name: string }
  percent: number
}

function renderActiveShape(props: ActiveShapeProps) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent } = props

  return (
    <g>
      <text x={cx} y={cy - 10} textAnchor="middle" fill="#e6edf3" fontSize={13} fontWeight={600}>
        {payload.name}
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" fill="#6e7681" fontSize={11}>
        {(percent * 100).toFixed(1)}%
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 6} startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={outerRadius + 10} outerRadius={outerRadius + 14} startAngle={startAngle} endAngle={endAngle} fill={fill} />
    </g>
  )
}

export function RegionPieChart() {
  const [activeIndex, setActiveIndex] = useState(0)
  const metrics = useMetricStore((s) => s.metrics)
  const filters = useFilterStore((s) => s.filters)

  const data = useMemo(() => {
    const counts: Partial<Record<RegionName, number>> = {}
    metrics.forEach((m) => {
      if (m.type !== 'throughput') return
      if (filters.services.length && !filters.services.includes(m.service)) return
      counts[m.region] = (counts[m.region] ?? 0) + m.value
    })
    return Object.entries(counts).map(([name, value]) => ({ name, value: Math.round(value!) }))
  }, [metrics, filters.services])

  const onPieEnter = useCallback((_: unknown, index: number) => setActiveIndex(index), [])

  if (!data.length) {
    return <div className="h-48 flex items-center justify-center text-gray-500 text-sm">No data</div>
  }

  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            activeIndex={activeIndex}
            activeShape={renderActiveShape as (props: unknown) => React.ReactElement}
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={75}
            dataKey="value"
            onMouseEnter={onPieEnter}
            isAnimationActive={false}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name as RegionName] ?? '#58a6ff'} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#1c2333', border: '1px solid #30363d', borderRadius: 8, fontSize: 12 }}
            formatter={(v: number) => [`${(v / 1e6).toFixed(1)}M req`, 'Throughput']}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
