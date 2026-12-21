export function MetricCard({
  title,
  icon: Icon,
  accentClass = 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  badge,
  value,
  unit,
  subtitle,
  children,
  footer,
  onClick,
  className = '',
}) {
  const interactive = typeof onClick === 'function'

  return (
    <div
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      className={`surface-card rounded-2xl p-5 flex flex-col justify-between gap-4 ${
        interactive ? 'surface-card-interactive cursor-pointer text-left' : ''
      } ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {Icon && (
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${accentClass}`}>
              <Icon className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-[13px] font-medium text-[var(--text-secondary)] truncate">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {badge}
      </div>

      {/* Primary KPI */}
      <div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[var(--text-primary)]">
            {value}
          </span>
          {unit && (
            <span className="text-sm font-medium text-[var(--text-muted)] tabular-nums">
              {unit}
            </span>
          )}
        </div>
      </div>

      {/* Visual body (progress / sparkline / dual stats) */}
      {children && <div className="space-y-3">{children}</div>}

      {/* Footer metadata */}
      {footer && (
        <div className="border-t border-[var(--border-subtle)] pt-3 text-[11.5px] text-[var(--text-muted)]">
          {footer}
        </div>
      )}
    </div>
  )
}
