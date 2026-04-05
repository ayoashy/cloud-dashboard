import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/AppShell'
import { Dashboard } from '@/pages/Dashboard'
import { AlertsPage } from '@/pages/Alerts'
import { SettingsPage } from '@/pages/Settings'
import { seedIfNeeded } from '@/lib/seeders'
import { startSimulation } from '@/lib/simulator'
import { useMetricStore } from '@/store/metricStore'
import { useAlertStore } from '@/store/alertStore'
import { useLayoutStore } from '@/store/layoutStore'

function App() {
  const loadMetrics = useMetricStore((s) => s.loadFromStorage)
  const loadAlerts = useAlertStore((s) => s.loadFromStorage)
  const loadLayout = useLayoutStore((s) => s.loadFromStorage)

  useEffect(() => {
    // 1. Seed LocalStorage if first run
    seedIfNeeded()
    // 2. Hydrate Zustand stores from LocalStorage
    loadMetrics()
    loadAlerts()
    loadLayout()
    // 3. Start live simulation
    startSimulation()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="h-full dark">
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
