import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function DashboardLayout({
  activePage,
  onNavigate,
  hostname,
  connectionStatus,
  lastUpdated,
  isRefreshing,
  onRefresh,
  theme,
  onToggleTheme,
  alertCount,
  criticalCount,
  useMockData,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        alertCount={alertCount}
        criticalCount={criticalCount}
        useMockData={useMockData}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-ambient">
        <Topbar
          activePage={activePage}
          hostname={hostname}
          connectionStatus={connectionStatus}
          lastUpdated={lastUpdated}
          isRefreshing={isRefreshing}
          onRefresh={onRefresh}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px] space-y-6 pb-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
