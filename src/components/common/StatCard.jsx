import React from 'react';

/**
 * Reusable StatCard component for KPI metrics and summary figures.
 */
export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel = 'vs last period',
  isPositive = true,
  subtitle,
  variant = 'primary',
  loading = false,
  onClick
}) {
  const variantStyles = {
    primary: { border: 'border-blue-500/20', bg: 'bg-blue-500/10', text: 'text-blue-400' },
    success: { border: 'border-emerald-500/20', bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
    warning: { border: 'border-amber-500/20', bg: 'bg-amber-500/10', text: 'text-amber-400' },
    danger: { border: 'border-rose-500/20', bg: 'bg-rose-500/10', text: 'text-rose-400' },
    accent: { border: 'border-indigo-500/20', bg: 'bg-indigo-500/10', text: 'text-indigo-400' }
  };

  const currentVariant = variantStyles[variant] || variantStyles.primary;

  return (
    <div
      onClick={onClick}
      className={`stat-card dashboard-card ${onClick ? 'cursor-pointer hover:border-slate-600 transition-all' : ''}`}
      style={{
        background: 'var(--bg-card, #151e2d)',
        border: '1px solid var(--border-color, #1e293b)',
        borderRadius: '12px',
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
        <div>
          <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary, #94a3b8)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {title}
          </span>
          <div style={{ fontSize: '1.85rem', fontWeight: 700, color: 'var(--text-primary, #f8fafc)', marginTop: '0.25rem' }}>
            {loading ? (
              <span className="animate-pulse" style={{ opacity: 0.5 }}>...</span>
            ) : (
              value ?? 0
            )}
          </div>
        </div>

        {Icon && (
          <div
            style={{
              padding: '0.65rem',
              borderRadius: '10px',
              backgroundColor: 'var(--bg-hover, #1e293b)',
              color: 'var(--accent-primary, #38bdf8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            className={currentVariant.text}
          >
            {React.isValidElement(Icon) ? Icon : <Icon size={22} />}
          </div>
        )}
      </div>

      {(trend !== undefined || subtitle) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', marginTop: '0.25rem' }}>
          {trend !== undefined && (
            <span
              style={{
                fontWeight: 600,
                color: isPositive ? '#10b981' : '#ef4444',
                display: 'inline-flex',
                alignItems: 'center'
              }}
            >
              {isPositive ? '↑' : '↓'} {trend}
            </span>
          )}
          <span style={{ color: 'var(--text-muted, #64748b)' }}>
            {subtitle || trendLabel}
          </span>
        </div>
      )}
    </div>
  );
}

