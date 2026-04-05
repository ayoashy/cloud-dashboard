import { useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAlertStore } from '@/store/alertStore'
import { useFilterStore } from '@/store/filterStore'
import { toast } from 'sonner'

export function useAlerts() {
  const alerts = useAlertStore((s) => s.alerts)
  const filters = useFilterStore((s) => s.filters)

  return useMemo(() => {
    return alerts.filter((a) => {
      if (filters.services.length > 0 && !filters.services.includes(a.service)) return false
      if (filters.regions.length > 0 && !filters.regions.includes(a.region)) return false
      if (filters.severities.length > 0 && !filters.severities.includes(a.severity)) return false
      return true
    })
  }, [alerts, filters])
}

/** Simulate an API call with 20% failure rate */
function simulateMuteApi(_id: string, _muted: boolean): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < 0.2) {
        reject(new Error('Server error — mute state could not be saved'))
      } else {
        resolve()
      }
    }, 700)
  })
}

export function useMuteAlert() {
  const { muteAlert, unmuteAlert, rollbackMute, alerts } = useAlertStore()

  return useMutation({
    mutationFn: ({ id, muted }: { id: string; muted: boolean }) =>
      simulateMuteApi(id, muted),

    onMutate: ({ id, muted }) => {
      // Snapshot previous value for rollback
      const prev = alerts.find((a) => a.id === id)?.muted ?? false
      // Optimistically update
      if (muted) muteAlert(id)
      else unmuteAlert(id)
      return { id, prev }
    },

    onError: (_err, _vars, ctx) => {
      if (!ctx) return
      // Roll back to previous state
      rollbackMute(ctx.id, ctx.prev)
      toast.error('Failed to save — alert reverted', { duration: 4000 })
    },

    onSuccess: (_data, { muted }) => {
      toast.success(muted ? 'Alert muted' : 'Alert unmuted', { duration: 2000 })
    },
  })
}
