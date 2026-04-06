import { useCallback } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import { useLayoutStore } from '@/store/layoutStore'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { WidgetSlot } from './WidgetSlot'
import { LatencyChart } from '@/features/charts/LatencyChart'
import { ErrorRateChart } from '@/features/charts/ErrorRateChart'
import { ThroughputChart } from '@/features/charts/ThroughputChart'
import { RegionPieChart } from '@/features/charts/RegionPieChart'
import { MetricCard } from './MetricCard'
import { ServiceStatus } from './ServiceStatus'
import { AlertFeedWidget } from '@/features/alerts/AlertList'
import type { WidgetType } from '@/types'

function WidgetContent({ type }: { type: WidgetType }) {
  switch (type) {
    case 'latency_chart': return <LatencyChart />
    case 'error_rate_chart': return <ErrorRateChart />
    case 'throughput_chart': return <ThroughputChart />
    case 'region_pie': return <RegionPieChart />
    case 'metric_card': return <MetricCard type="latency" />
    case 'service_status': return <ServiceStatus />
    case 'alert_feed': return <AlertFeedWidget />
    default: return null
  }
}

export function WidgetGrid() {
  const { widgets, reorder } = useLayoutStore()
  const visible = widgets.filter((w) => w.visible).sort((a, b) => a.order - b.order)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      if (over && active.id !== over.id) {
        reorder(active.id as string, over.id as string)
      }
    },
    [reorder]
  )

  if (visible.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500 text-sm">
        No widgets visible — enable some in{' '}
        <a href="/settings" className="text-brand hover:underline">Settings</a>
      </div>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={visible.map((w) => w.id)} strategy={rectSortingStrategy}>
        {/*
         * Responsive grid:
         *   mobile  (<md): 1 column
         *   tablet  (md):  2 columns
         *   desktop (lg+): 3 columns
         *
         * CSS custom property --cols lets WidgetSlot use gridColumn span
         * without overflowing on small screens.
         */}
        <div className="grid gap-3 md:gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((w) => (
            <WidgetSlot key={w.id} config={w}>
              <ErrorBoundary name={w.id}>
                <WidgetContent type={w.type} />
              </ErrorBoundary>
            </WidgetSlot>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
