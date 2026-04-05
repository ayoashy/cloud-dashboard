import { create } from 'zustand'
import type { WidgetConfig } from '@/types'
import { lsGet, lsSet } from '@/lib/localStorage'
import { LS_KEYS } from '@/types'
import { DEFAULT_WIDGETS } from '@/lib/seeders'

interface LayoutStore {
  widgets: WidgetConfig[]
  reorder: (activeId: string, overId: string) => void
  toggleVisible: (id: string) => void
  setSpan: (id: string, span: 1 | 2 | 3) => void
  resetLayout: () => void
  loadFromStorage: () => void
}

function persist(widgets: WidgetConfig[]) {
  lsSet(LS_KEYS.LAYOUT, widgets)
}

export const useLayoutStore = create<LayoutStore>((set) => ({
  widgets: DEFAULT_WIDGETS,

  loadFromStorage: () => {
    const saved = lsGet<WidgetConfig[]>(LS_KEYS.LAYOUT)
    if (saved && saved.length > 0) {
      set({ widgets: saved })
    }
  },

  reorder: (activeId, overId) => {
    set((s) => {
      const items = [...s.widgets]
      const activeIdx = items.findIndex((w) => w.id === activeId)
      const overIdx = items.findIndex((w) => w.id === overId)
      if (activeIdx === -1 || overIdx === -1) return s

      const [moved] = items.splice(activeIdx, 1)
      items.splice(overIdx, 0, moved)
      const reordered = items.map((w, i) => ({ ...w, order: i }))
      persist(reordered)
      return { widgets: reordered }
    })
  },

  toggleVisible: (id) => {
    set((s) => {
      const widgets = s.widgets.map((w) =>
        w.id === id ? { ...w, visible: !w.visible } : w
      )
      persist(widgets)
      return { widgets }
    })
  },

  setSpan: (id, span) => {
    set((s) => {
      const widgets = s.widgets.map((w) => (w.id === id ? { ...w, span } : w))
      persist(widgets)
      return { widgets }
    })
  },

  resetLayout: () => {
    persist(DEFAULT_WIDGETS)
    set({ widgets: DEFAULT_WIDGETS })
  },
}))
