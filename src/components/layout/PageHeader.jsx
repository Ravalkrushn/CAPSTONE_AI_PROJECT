import React from 'react';

/**
 * Reusable PageHeader component for standardizing page titles, badges, and action bars.
 */
export default function PageHeader({
  title,
  subtitle,
  badge,
  actions,
  breadcrumbs,
  className = ''
}) {
  return (
    <div
      className={`page-header ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        marginBottom: '1.75rem',
        width: '100%'
      }}
    >
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.8rem',
            color: 'var(--text-muted, #64748b)',
            marginBottom: '0.25rem'
          }}
        >
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.label || idx}>
              {idx > 0 && <span>/</span>}
              {crumb.path ? (
                <a
                  href={crumb.path}
                  style={{
                    color: 'var(--text-secondary, #94a3b8)',
                    textDecoration: 'none'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-primary, #38bdf8)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary, #94a3b8)')}
                >
                  {crumb.label}
                </a>
              ) : (
                <span style={{ color: 'var(--text-primary, #f8fafc)' }}>{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 700,
              color: 'var(--text-primary, #f8fafc)',
              margin: 0,
              letterSpacing: '-0.02em'
            }}
          >
            {title}
          </h1>
          {badge && (
            <div>{badge}</div>
          )}
        </div>

        {actions && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {actions}
          </div>
        )}
      </div>

      {subtitle && (
        <p
          style={{
            fontSize: '0.9rem',
            color: 'var(--text-secondary, #94a3b8)',
            margin: 0,
            maxWidth: '48rem',
            lineHeight: 1.5
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

