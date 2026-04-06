import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { Toaster } from 'sonner'
import { useUiStore } from '@/store/uiStore'

export function AppShell() {
  const { sidebarOpen, closeSidebar } = useUiStore()

  return (
    <div className="flex h-full bg-surface">
      {/*
       * Desktop (lg+): full sidebar always visible
       * Tablet (md–lg): icon-strip sidebar always visible
       * Mobile (<md): hidden by default, slide-in drawer
       */}

      {/* Desktop / Tablet sidebar — always in layout flow */}
      <div className="hidden md:flex">
        {/* lg+: full labels; md–lg: icon-only strip */}
        <div className="hidden lg:flex">
          <Sidebar collapsed={false} />
        </div>
        <div className="flex lg:hidden">
          <Sidebar collapsed={true} />
        </div>
      </div>

      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* Mobile slide-in drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-40 md:hidden transition-transform duration-250 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <Sidebar collapsed={false} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 overflow-auto p-3 md:p-4">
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
