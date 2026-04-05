import { useState, useRef, useEffect } from 'react'

interface Option<T extends string> {
  value: T
  label: string
}

interface MultiSelectProps<T extends string> {
  label: string
  options: Option<T>[]
  selected: T[]
  onChange: (values: T[]) => void
  placeholder?: string
}

export function MultiSelect<T extends string>({
  label,
  options,
  selected,
  onChange,
  placeholder = 'All',
}: MultiSelectProps<T>) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  )

  const toggle = (v: T) => {
    if (selected.includes(v)) {
      onChange(selected.filter((s) => s !== v))
    } else {
      onChange([...selected, v])
    }
  }

  const allSelected = selected.length === options.length
  const toggleAll = () => onChange(allSelected ? [] : options.map((o) => o.value))

  const displayText =
    selected.length === 0
      ? placeholder
      : selected.length === 1
      ? options.find((o) => o.value === selected[0])?.label ?? selected[0]
      : `${selected.length} selected`

  return (
    <div ref={ref} className="relative">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <button
        onClick={() => setOpen((p) => !p)}
        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors min-w-[120px] ${
          selected.length > 0
            ? 'border-brand/50 bg-brand/10 text-brand'
            : 'border-surface-border bg-surface-2 text-gray-300 hover:border-gray-500'
        }`}
      >
        <span className="flex-1 text-left truncate">{displayText}</span>
        <svg className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 16 16" fill="currentColor">
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full mt-1 left-0 z-50 bg-surface-2 border border-surface-border rounded-lg shadow-xl w-52 animate-slide-in">
          <div className="p-2 border-b border-surface-border">
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full bg-surface-3 border border-surface-border rounded px-2 py-1 text-xs text-gray-200 placeholder-gray-500 outline-none focus:border-brand/50"
            />
          </div>
          <div className="max-h-52 overflow-y-auto p-1">
            <button
              onClick={toggleAll}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-gray-400 hover:bg-surface-3 hover:text-gray-100 transition-colors"
            >
              <span className={`w-3.5 h-3.5 border rounded flex items-center justify-center flex-shrink-0 ${allSelected ? 'bg-brand border-brand' : 'border-gray-500'}`}>
                {allSelected && <svg viewBox="0 0 10 10" fill="white" className="w-2.5 h-2.5"><path d="M1.5 5l2.5 2.5 5-5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </span>
              Select all
            </button>
            {filtered.map((o) => (
              <button
                key={o.value}
                onClick={() => toggle(o.value)}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-gray-300 hover:bg-surface-3 hover:text-gray-100 transition-colors"
              >
                <span className={`w-3.5 h-3.5 border rounded flex items-center justify-center flex-shrink-0 ${selected.includes(o.value) ? 'bg-brand border-brand' : 'border-gray-600'}`}>
                  {selected.includes(o.value) && <svg viewBox="0 0 10 10" fill="white" className="w-2.5 h-2.5"><path d="M1.5 5l2.5 2.5 5-5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </span>
                {o.label}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-xs text-gray-500 text-center py-3">No results</p>
            )}
          </div>
          {selected.length > 0 && (
            <div className="p-2 border-t border-surface-border">
              <button
                onClick={() => onChange([])}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                Clear selection
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
