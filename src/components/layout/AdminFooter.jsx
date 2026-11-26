import React from 'react';

/**
 * Reusable AdminFooter component for administrative layouts and municipal portals.
 */
export default function AdminFooter({ className = '' }) {
  return (
    <footer
      className={`admin-footer ${className}`}
      style={{
        marginTop: 'auto',
        padding: '1.25rem 2rem',
        borderTop: '1px solid var(--border-color, #1e293b)',
        backgroundColor: 'var(--bg-secondary, #121a28)',
        color: 'var(--text-muted, #64748b)',
        fontSize: '0.8rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span>UrbanPulse AI © 2026 Smart City Governance Platform</span>
        <span>•</span>
        <span style={{ color: 'var(--text-secondary, #94a3b8)' }}>Ahmedabad Municipal Operations</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#10b981',
              boxShadow: '0 0 6px rgba(16, 185, 129, 0.6)'
            }}
          />
          <span style={{ color: 'var(--text-secondary, #94a3b8)', fontWeight: 500 }}>
            Systems Operational
          </span>
        </div>
        <span
          style={{
            padding: '0.15rem 0.5rem',
            backgroundColor: 'var(--bg-hover, #1e293b)',
            borderRadius: '4px',
            fontSize: '0.75rem',
            color: 'var(--accent-primary, #38bdf8)'
          }}
        >
          v2.4.0
        </span>
      </div>
    </footer>
  );
}

