import { useEffect, useMemo, useState } from 'react'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { LoadingState } from './components/common/LoadingState'
import { ErrorState } from './components/common/ErrorState'
import { Overview } from './pages/Overview'
import { Performance } from './pages/Performance'
import { Processes } from './pages/Processes'
import { Storage } from './pages/Storage'
import { Network } from './pages/Network'
import { SystemInfo } from './pages/SystemInfo'
import { Alerts } from './pages/Alerts'
import { Settings } from './pages/Settings'
import { useTheme } from './hooks/useTheme'
import { useSettings } from './hooks/useSettings'
import { useMetrics } from './hooks/useMetrics'
import { evaluateAlerts } from './utils/alertRules'

const VALID_PAGES = new Set([
  'overview',
  'performance',
  'processes',
  'storage',
  'network',
  'system',
  'alerts',
  'settings',
])

function readHashPage() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase()
  return VALID_PAGES.has(raw) ? raw : 'overview'
}

export default function App() {
  const [activePage, setActivePage] = useState(readHashPage)
  const [paused, setPaused] = useState(false)

  const { theme, setTheme, toggleTheme } = useTheme()
  const { settings, updateSettings, updateThreshold, resetSettings } = useSettings()

  const {
    metrics,
    history,
    isLoading,
    isRefreshing,
    error,
    lastUpdated,
    status,
    refresh,
    clearHistory,
  } = useMetrics({
    apiBaseUrl: settings.apiBaseUrl,
    useMockData: settings.useMockData,
    pollIntervalMs: settings.pollIntervalMs,
    historyLimit: settings.historyLimit,
    paused,
  })

  // Sync URL hash with active page for browser back/forward navigation
  useEffect(() => {
    const onHashChange = () => setActivePage(readHashPage())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = (page) => {
    const next = VALID_PAGES.has(page) ? page : 'overview'
    setActivePage(next)
    if (window.location.hash !== `#/${next}`) {
      window.location.hash = `#/${next}`
    }
  }

  const { alerts, checks } = useMemo(
    () => evaluateAlerts(metrics, settings.thresholds, lastUpdated || new Date()),
    [metrics, settings.thresholds, lastUpdated]
  )

  const criticalCount = alerts.filter((a) => a.severity === 'critical').length

  const renderPage = () => {
    // Settings is always accessible even when disconnected
    if (activePage === 'settings') {
      return (
        <Settings
          settings={settings}
          onUpdateSettings={updateSettings}
          onUpdateThreshold={updateThreshold}
          onResetSettings={resetSettings}
          theme={theme}
          onSetTheme={setTheme}
          connectionStatus={status}
        />
      )
    }

    if (isLoading && !metrics) {
      return <LoadingState />
    }

    if (error && !metrics) {
      return (
        <ErrorState
          message={error}
          apiBaseUrl={settings.apiBaseUrl}
          onRetry={refresh}
          onSwitchToMock={() => updateSettings({ useMockData: true })}
          onOpenSettings={() => navigate('settings')}
        />
      )
    }

    if (!metrics) {
      return <LoadingState message="Waiting for initial metrics response…" />
    }

    const inlineErrorBanner = error ? (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/[0.08] px-4 py-2.5 text-xs text-rose-500">
        <span>Polling error (showing last successful snapshot): {error}</span>
        <button
          type="button"
          onClick={refresh}
          className="font-semibold underline hover:no-underline cursor-pointer"
        >
          Retry
        </button>
      </div>
    ) : null

    const pageView = (() => {
      switch (activePage) {
        case 'performance':
          return (
            <Performance
              metrics={metrics}
              history={history}
              thresholds={settings.thresholds}
              historyLimit={settings.historyLimit}
              useMockData={settings.useMockData}
              paused={paused}
              onTogglePause={() => setPaused((p) => !p)}
              onClearHistory={clearHistory}
            />
          )
        case 'processes':
          return <Processes metrics={metrics} thresholds={settings.thresholds} />
        case 'storage':
          return (
            <Storage
              metrics={metrics}
              history={history}
              thresholds={settings.thresholds}
              historyLimit={settings.historyLimit}
              useMockData={settings.useMockData}
            />
          )
        case 'network':
          return (
            <Network
              metrics={metrics}
              history={history}
              historyLimit={settings.historyLimit}
              useMockData={settings.useMockData}
            />
          )
        case 'system':
          return (
            <SystemInfo
              metrics={metrics}
              lastUpdated={lastUpdated}
              useMockData={settings.useMockData}
              apiBaseUrl={settings.apiBaseUrl}
            />
          )
        case 'alerts':
          return (
            <Alerts
              alerts={alerts}
              checks={checks}
              onOpenSettings={() => navigate('settings')}
            />
          )
        case 'overview':
        default:
          return (
            <Overview
              metrics={metrics}
              history={history}
              alerts={alerts}
              thresholds={settings.thresholds}
              useMockData={settings.useMockData}
              onNavigate={navigate}
            />
          )
      }
    })()

    return (
      <>
        {inlineErrorBanner}
        {pageView}
      </>
    )
  }

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={navigate}
      hostname={metrics?.system_info?.hostname}
      connectionStatus={status}
      lastUpdated={lastUpdated}
      isRefreshing={isRefreshing}
      onRefresh={refresh}
      theme={theme}
      onToggleTheme={toggleTheme}
      alertCount={alerts.length}
      criticalCount={criticalCount}
      useMockData={settings.useMockData}
    >
      {renderPage()}
    </DashboardLayout>
  )
}
