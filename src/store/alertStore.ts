import { create } from 'zustand'
import type { Alert, ServiceStatusMap } from '@/types'
import { lsGet, lsSet } from '@/lib/localStorage'
import { LS_KEYS } from '@/types'
import { DEFAULT_SERVICE_STATUS } from '@/lib/seeders'

interface AlertStore {
  alerts: Alert[]
  serviceStatus: ServiceStatusMap
  loadFromStorage: () => void
  muteAlert: (id: string) => void
  unmuteAlert: (id: string) => void
  rollbackMute: (id: string, prev: boolean) => void
  addAlert: (alert: Alert) => void
  setServiceStatus: (status: ServiceStatusMap) => void
}

export const useAlertStore = create<AlertStore>((set) => ({
  alerts: [],
  serviceStatus: DEFAULT_SERVICE_STATUS,

  loadFromStorage: () => {
    const alerts = lsGet<Alert[]>(LS_KEYS.ALERTS) ?? []
    const status = lsGet<ServiceStatusMap>(LS_KEYS.SERVICE_STATUS) ?? DEFAULT_SERVICE_STATUS
    set({ alerts, serviceStatus: status })
  },

  muteAlert: (id) => {
    set((s) => {
      const alerts = s.alerts.map((a) => (a.id === id ? { ...a, muted: true } : a))
      lsSet(LS_KEYS.ALERTS, alerts)
      return { alerts }
    })
  },

  unmuteAlert: (id) => {
    set((s) => {
      const alerts = s.alerts.map((a) => (a.id === id ? { ...a, muted: false } : a))
      lsSet(LS_KEYS.ALERTS, alerts)
      return { alerts }
    })
  },

  rollbackMute: (id, prev) => {
    set((s) => {
      const alerts = s.alerts.map((a) => (a.id === id ? { ...a, muted: prev } : a))
      lsSet(LS_KEYS.ALERTS, alerts)
      return { alerts }
    })
  },

  addAlert: (alert) => {
    set((s) => {
      const alerts = [alert, ...s.alerts].slice(0, 500) // cap at 500
      lsSet(LS_KEYS.ALERTS, alerts)
      return { alerts }
    })
  },

  setServiceStatus: (serviceStatus) => {
    lsSet(LS_KEYS.SERVICE_STATUS, serviceStatus)
    set({ serviceStatus })
  },
}))
