import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { Toaster } from 'sonner'

export function AppShell() {
  return (
    <div className="flex h-full bg-surface">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-auto p-4">
          <Outlet />
        </main>
      </div>
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: 'bg-surface-2 border-surface-border text-gray-100',
            error: 'border-critical/50',
            success: 'border-success/50',
          },
        }}
      />
    </div>
  )
}
