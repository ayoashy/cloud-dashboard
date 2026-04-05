import { create } from 'zustand'
import type { FilterState, ServiceName, RegionName, AlertSeverity, MetricType } from '@/types'

const now = Date.now()
const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000

interface FilterStore {
  filters: FilterState
  setServices: (services: ServiceName[]) => void
  setRegions: (regions: RegionName[]) => void
  setSeverities: (severities: AlertSeverity[]) => void
  setMetricType: (type: MetricType) => void
  setDateRange: (from: number, to: number) => void
  resetFilters: () => void
  patchFilters: (partial: Partial<FilterState>) => void
}

const DEFAULT_FILTERS: FilterState = {
  services: [],
  regions: [],
  severities: [],
  metricType: 'latency',
  dateRange: { from: sevenDaysAgo, to: now },
}

export const useFilterStore = create<FilterStore>((set) => ({
  filters: DEFAULT_FILTERS,
  setServices: (services) => set((s) => ({ filters: { ...s.filters, services } })),
  setRegions: (regions) => set((s) => ({ filters: { ...s.filters, regions } })),
  setSeverities: (severities) => set((s) => ({ filters: { ...s.filters, severities } })),
  setMetricType: (metricType) => set((s) => ({ filters: { ...s.filters, metricType } })),
  setDateRange: (from, to) => set((s) => ({ filters: { ...s.filters, dateRange: { from, to } } })),
  resetFilters: () => set({ filters: DEFAULT_FILTERS }),
  patchFilters: (partial) => set((s) => ({ filters: { ...s.filters, ...partial } })),
}))
