import React from 'react';

/**
 * Reusable StatusBadge component for rendering consistent status and risk indicators.
 */
export default function StatusBadge({
  status,
  variant,
  size = 'md',
  dot = true,
  children,
  className = ''
}) {
  const normalized = String(status || children || '').toUpperCase();

  const getVariantStyles = () => {
    if (variant) {
      switch (variant) {
        case 'success':
          return { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.3)' };
        case 'warning':
          return { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' };
        case 'danger':
          return { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.3)' };
        case 'info':
          return { bg: 'rgba(56, 189, 248, 0.15)', text: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' };
        default:
          return { bg: 'rgba(148, 163, 184, 0.15)', text: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' };
      }
    }

    // Auto-detect based on common domain statuses
    if (['RESOLVED', 'ACTIVE', 'HEALTHY', 'NORMAL', 'LOW', 'COMPLETED', 'PASSED'].includes(normalized)) {
      return { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.3)' };
    }
    if (['PENDING', 'MEDIUM', 'MODERATE', 'IN PROGRESS', 'IN_PROGRESS', 'REVIEW'].includes(normalized)) {
      return { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.3)' };
    }
    if (['HIGH', 'CRITICAL', 'REJECTED', 'FAILED', 'ERROR', 'EMERGENCY', 'BLOCKED', 'CLOSED'].includes(normalized)) {
      return { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.3)' };
    }

    return { bg: 'rgba(56, 189, 248, 0.15)', text: '#38bdf8', border: 'rgba(56, 189, 248, 0.3)' };
  };

  const sizeStyles = {
    sm: { padding: '0.15rem 0.5rem', fontSize: '0.7rem', gap: '0.3rem' },
    md: { padding: '0.25rem 0.65rem', fontSize: '0.78rem', gap: '0.4rem' },
    lg: { padding: '0.35rem 0.85rem', fontSize: '0.88rem', gap: '0.5rem' }
  };

  const currentVariant = getVariantStyles();
  const currentSize = sizeStyles[size] || sizeStyles.md;

  return (
    <span
      className={`status-badge inline-flex items-center font-medium rounded-full ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: currentSize.padding,
        fontSize: currentSize.fontSize,
        gap: currentSize.gap,
        backgroundColor: currentVariant.bg,
        color: currentVariant.text,
        border: `1px solid ${currentVariant.border}`,
        borderRadius: '9999px',
        fontWeight: 600,
        letterSpacing: '0.025em',
        lineHeight: 1
      }}
    >
      {dot && (
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: currentVariant.text
          }}
        />
      )}
      {children || status || 'N/A'}
    </span>
  );
}

