import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { WidgetConfig } from '@/types'

interface WidgetSlotProps {
  config: WidgetConfig
  children: React.ReactNode
}

/**
 * Span rules:
 *   mobile  (<md): always 1 col — ignore config.span
 *   tablet  (md):  cap at 2 cols
 *   desktop (lg+): use config.span (1, 2, or 3)
 *
 * We apply span via inline style only from lg up (via a CSS custom property
 * trick is not needed — we use a small JS helper to produce the right class).
 */
function spanClass(span: WidgetConfig['span']): string {
  // mobile: col-span-1 always
  // tablet (md): cap to 2
  // desktop (lg): full span
  if (span === 1) return 'col-span-1'
  if (span === 2) return 'col-span-1 md:col-span-2'
  // span 3
  return 'col-span-1 md:col-span-2 lg:col-span-3'
}

export function WidgetSlot({ config, children }: WidgetSlotProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: config.id })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card p-3 md:p-4 flex flex-col gap-3 ${spanClass(config.span)} ${isDragging ? 'ring-1 ring-brand/50 shadow-xl' : ''}`}
    >
      {/* Widget header */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="text-gray-600 hover:text-gray-400 transition-colors cursor-grab active:cursor-grabbing touch-none p-0.5"
          title="Drag to reorder"
        >
          <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
            <circle cx="5" cy="4" r="1.2" />
            <circle cx="11" cy="4" r="1.2" />
            <circle cx="5" cy="8" r="1.2" />
            <circle cx="11" cy="8" r="1.2" />
            <circle cx="5" cy="12" r="1.2" />
            <circle cx="11" cy="12" r="1.2" />
          </svg>
        </button>
        <h3 className="text-xs font-medium text-gray-400 flex-1">{config.title}</h3>
      </div>

      {/* Widget content */}
      <div className="flex-1 min-h-0">{children}</div>
    </div>
  )
}
