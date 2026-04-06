import { useMetricStore } from '@/store/metricStore'
import { useFilterStore } from '@/store/filterStore'
import { useUiStore } from '@/store/uiStore'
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
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)

  const activePreset = DATE_PRESETS.find(
    (p) => Math.abs(filters.dateRange.to - filters.dateRange.from - p.ms) < 60_000
  )

  return (
    <header className="h-12 flex-shrink-0 bg-surface-1 border-b border-surface-border flex items-center px-3 gap-2 md:px-4 md:gap-4">
      {/* Hamburger — mobile only */}
      <button
        onClick={toggleSidebar}
        className="md:hidden flex items-center justify-center w-8 h-8 rounded-md text-gray-400 hover:text-gray-100 hover:bg-surface-3 transition-colors flex-shrink-0"
        aria-label="Toggle navigation"
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h14M3 10h14M3 15h14" />
        </svg>
      </button>

      {/* App name — mobile only (desktop shows it in sidebar) */}
      <span className="md:hidden text-sm font-semibold text-gray-100">CloudLatency</span>

      {/* Date range presets — hidden on smallest screens, shown from sm */}
      <div className="hidden sm:flex items-center gap-1">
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

      {/* Date presets compact on xs — show only active or a short version */}
      <div className="flex sm:hidden items-center gap-1">
        {DATE_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => setDateRange(Date.now() - p.ms, Date.now())}
            className={`px-1.5 py-0.5 rounded text-xs font-medium transition-colors ${
              activePreset?.label === p.label
                ? 'bg-brand/20 text-brand'
                : 'text-gray-500 hover:text-gray-100 hover:bg-surface-3'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom range display — medium+ only */}
      <div className="hidden lg:flex items-center gap-1 text-xs text-gray-500 font-mono">
        <span>{format(filters.dateRange.from, 'MMM d HH:mm')}</span>
        <span>→</span>
        <span>{format(filters.dateRange.to, 'MMM d HH:mm')}</span>
      </div>

      <div className="flex-1" />

      {/* Live toggle */}
      <button
        onClick={() => setLiveMode(!liveMode)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
          liveMode
            ? 'border-success/50 text-success bg-success/10'
            : 'border-surface-border text-gray-400 hover:text-gray-100'
        }`}
      >
        {liveMode && (
          <span className="relative flex h-2 w-2 flex-shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
          </span>
        )}
        <span className="hidden sm:inline">{liveMode ? 'Live' : 'Paused'}</span>
      </button>
    </header>
  )
}
