import { create } from 'zustand'
import type { MetricDataPoint } from '@/types'
import { lsGet, lsSet } from '@/lib/localStorage'
import { LS_KEYS } from '@/types'

interface MetricStore {
  metrics: MetricDataPoint[]
  liveMode: boolean
  loadFromStorage: () => void
  appendMetric: (point: MetricDataPoint) => void
  appendMetrics: (points: MetricDataPoint[]) => void
  setLiveMode: (v: boolean) => void
}

export const useMetricStore = create<MetricStore>((set) => ({
  metrics: [],
  liveMode: true,

  loadFromStorage: () => {
    const metrics = lsGet<MetricDataPoint[]>(LS_KEYS.METRICS) ?? []
    set({ metrics })
  },

  appendMetric: (point) => {
    set((s) => {
      const metrics = [...s.metrics, point]
      lsSet(LS_KEYS.METRICS, metrics)
      return { metrics }
    })
  },

  appendMetrics: (points) => {
    set((s) => {
      const metrics = [...s.metrics, ...points]
      lsSet(LS_KEYS.METRICS, metrics)
      return { metrics }
    })
  },

  setLiveMode: (liveMode) => set({ liveMode }),
}))
