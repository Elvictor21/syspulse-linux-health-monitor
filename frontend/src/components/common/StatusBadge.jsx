const VARIANT_STYLES = {
  healthy:
    'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  warning:
    'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
  critical:
    'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25',
  info:
    'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
  mock:
    'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/25',
  neutral:
    'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20',
}

const DOT_STYLES = {
  healthy: 'bg-emerald-500',
  warning: 'bg-amber-500',
  critical: 'bg-rose-500',
  info: 'bg-blue-500',
  mock: 'bg-violet-500',
  neutral: 'bg-slate-400',
}

export function StatusBadge({ variant = 'neutral', label, pulse = false, size = 'sm', className = '' }) {
  const sizeClass =
    size === 'xs' ? 'px-2 py-0.5 text-[11px] gap-1.5' : 'px-2.5 py-1 text-xs gap-1.5'

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium leading-none whitespace-nowrap ${VARIANT_STYLES[variant] || VARIANT_STYLES.neutral} ${sizeClass} ${className}`}
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0">
        {pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${DOT_STYLES[variant] || DOT_STYLES.neutral}`}
          />
        )}
        <span
          className={`relative inline-flex h-1.5 w-1.5 rounded-full ${DOT_STYLES[variant] || DOT_STYLES.neutral}`}
        />
      </span>
      {label}
    </span>
  )
}
