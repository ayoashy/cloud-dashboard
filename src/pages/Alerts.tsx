import { AlertList } from '@/features/alerts/AlertList'

export function AlertsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-gray-100">Alerts</h1>
        <p className="text-xs text-muted mt-0.5">Mute noisy alerts with optimistic UI updates</p>
      </div>
      <AlertList />
    </div>
  )
}
