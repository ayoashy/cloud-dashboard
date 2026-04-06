import { useLayoutStore } from '@/store/layoutStore'
import { FilterBar } from '@/features/filters/FilterBar'
import { WidgetGrid } from '@/features/widgets/WidgetGrid'

export function Dashboard() {
  const { widgets, resetLayout } = useLayoutStore()
  const visibleCount = widgets.filter((w) => w.visible).length

  return (
    <div className="space-y-3 md:space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-100">Overview</h1>
          <p className="text-xs text-muted mt-0.5">{visibleCount} widgets active</p>
        </div>
        <button
          onClick={resetLayout}
          className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
        >
          Reset layout
        </button>
      </div>

      <FilterBar />
      <WidgetGrid />
    </div>
  )
}
