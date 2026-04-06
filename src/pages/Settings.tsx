import { useLayoutStore } from '@/store/layoutStore'
import { resetSeed, seedIfNeeded } from '@/lib/seeders'
import { useMetricStore } from '@/store/metricStore'
import { useAlertStore } from '@/store/alertStore'
import type { WidgetConfig } from '@/types'

const SPAN_OPTIONS: Array<{ value: WidgetConfig['span']; label: string }> = [
  { value: 1, label: '1 col' },
  { value: 2, label: '2 col' },
  { value: 3, label: '3 col' },
]

export function SettingsPage() {
  const { widgets, toggleVisible, setSpan, resetLayout } = useLayoutStore()
  const loadMetrics = useMetricStore((s) => s.loadFromStorage)
  const loadAlerts = useAlertStore((s) => s.loadFromStorage)

  function handleReseed() {
    resetSeed()
    seedIfNeeded()
    loadMetrics()
    loadAlerts()
  }

  return (
    <div className="space-y-4 md:space-y-6 max-w-2xl">
      <div>
        <h1 className="text-lg font-semibold text-gray-100">Settings</h1>
        <p className="text-xs text-muted mt-0.5">Configure your dashboard experience</p>
      </div>

      {/* Widget visibility */}
      <section className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-gray-200">Widget Layout</h2>
          <button
            onClick={resetLayout}
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Reset to defaults
          </button>
        </div>
        <div className="space-y-2">
          {widgets.map((w) => (
            <div key={w.id} className="flex items-center gap-3 py-2 border-b border-surface-border last:border-0">
              <button
                onClick={() => toggleVisible(w.id)}
                className={`w-8 h-4 rounded-full transition-colors relative ${
                  w.visible ? 'bg-brand' : 'bg-surface-3'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${
                    w.visible ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </button>
              <span className="text-sm text-gray-200 flex-1">{w.title}</span>
              {/* Span options — only meaningful on md+ where grid has 2–3 cols */}
              <div className="hidden md:flex gap-1">
                {SPAN_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSpan(w.id, opt.value)}
                    className={`px-2 py-0.5 rounded text-xs transition-colors ${
                      w.span === opt.value
                        ? 'bg-brand/20 text-brand'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Data management */}
      <section className="card p-4 space-y-3">
        <h2 className="text-sm font-medium text-gray-200">Data Management</h2>
        <p className="text-xs text-muted">
          All data is stored in LocalStorage. Re-seeding will generate fresh mock data.
        </p>
        <button
          onClick={handleReseed}
          className="px-3 py-1.5 bg-surface-3 hover:bg-surface-border text-gray-200 text-xs rounded-md transition-colors border border-surface-border"
        >
          Re-seed mock data
        </button>
      </section>
    </div>
  )
}
