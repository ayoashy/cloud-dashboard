import { useMetricStore } from '@/store/metricStore'
import { useFilterStore } from '@/store/filterStore'
import { format } from 'date-fns'

const DATE_PRESETS = [
  { label: '1h', ms: 60 * 60 * 1000 },
  { label: '6h', ms: 6 * 60 * 60 * 1000 },
  { label: '24h', ms: 24 * 60 * 60 * 1000 },
  { label: '7d', ms: 7 * 24 * 60 * 60 * 1000 },
]

export function Topbar() {
  const { liveMode, setLiveMode } = useMetricStore()
  const { filters, setDateRange } = useFilterStore()

  const activePreset = DATE_PRESETS.find(
    (p) => Math.abs(filters.dateRange.to - filters.dateRange.from - p.ms) < 60_000
  )

  return (
    <header className="h-12 flex-shrink-0 bg-surface-1 border-b border-surface-border flex items-center px-4 gap-4">
      {/* Date range presets */}
      <div className="flex items-center gap-1">
        {DATE_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => setDateRange(Date.now() - p.ms, Date.now())}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
              activePreset?.label === p.label
                ? 'bg-brand/20 text-brand'
                : 'text-gray-400 hover:text-gray-100 hover:bg-surface-3'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom range display */}
      <div className="hidden sm:flex items-center gap-1 text-xs text-gray-500 font-mono">
        <span>{format(filters.dateRange.from, 'MMM d HH:mm')}</span>
        <span>→</span>
        <span>{format(filters.dateRange.to, 'MMM d HH:mm')}</span>
      </div>

      <div className="flex-1" />

      {/* Live toggle */}
      <button
        onClick={() => setLiveMode(!liveMode)}
        className={`flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium border transition-colors ${
          liveMode
            ? 'border-success/50 text-success bg-success/10'
            : 'border-surface-border text-gray-400 hover:text-gray-100'
        }`}
      >
        {liveMode && (
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
          </span>
        )}
        {liveMode ? 'Live' : 'Paused'}
      </button>
    </header>
  )
}
