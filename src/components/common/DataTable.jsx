import React from 'react';

/**
 * Reusable DataTable component for rendering tabular city operations datasets.
 */
export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  emptyMessage = 'No records found.',
  onRowClick,
  className = '',
  pagination
}) {
  return (
    <div
      className={`data-table-container ${className}`}
      style={{
        background: 'var(--bg-card, #151e2d)',
        border: '1px solid var(--border-color, #1e293b)',
        borderRadius: '12px',
        overflow: 'hidden',
        width: '100%'
      }}
    >
      <div style={{ overflowX: 'auto', width: '100%' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            textAlign: 'left',
            fontSize: '0.875rem'
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: 'var(--bg-secondary, #121a28)',
                borderBottom: '1px solid var(--border-color, #1e293b)',
                color: 'var(--text-secondary, #94a3b8)',
                textTransform: 'uppercase',
                fontSize: '0.75rem',
                letterSpacing: '0.05em'
              }}
            >
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  style={{
                    padding: '0.85rem 1rem',
                    textAlign: col.align || 'left',
                    fontWeight: 600,
                    width: col.width || 'auto'
                  }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={columns.length || 1}
                  style={{
                    padding: '3rem 1rem',
                    textAlign: 'center',
                    color: 'var(--text-muted, #64748b)'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        border: '2px solid var(--border-color, #1e293b)',
                        borderTopColor: 'var(--accent-primary, #38bdf8)',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }}
                    />
                    <span>Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length || 1}
                  style={{
                    padding: '2.5rem 1rem',
                    textAlign: 'center',
                    color: 'var(--text-muted, #64748b)'
                  }}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr
                  key={row.id || row._id || rowIdx}
                  onClick={() => onRowClick && onRowClick(row)}
                  style={{
                    borderBottom: rowIdx === data.length - 1 ? 'none' : '1px solid var(--border-color, #1e293b)',
                    cursor: onRowClick ? 'pointer' : 'default',
                    transition: 'background-color 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (onRowClick) e.currentTarget.style.backgroundColor = 'var(--bg-hover, #1e293b)';
                  }}
                  onMouseLeave={(e) => {
                    if (onRowClick) e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {columns.map((col, colIdx) => (
                    <td
                      key={col.key || colIdx}
                      style={{
                        padding: '0.85rem 1rem',
                        textAlign: col.align || 'left',
                        color: 'var(--text-primary, #f8fafc)',
                        verticalAlign: 'middle'
                      }}
                    >
                      {col.render ? col.render(row[col.key], row, rowIdx) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0.75rem 1rem',
            borderTop: '1px solid var(--border-color, #1e293b)',
            backgroundColor: 'var(--bg-secondary, #121a28)',
            fontSize: '0.8rem',
            color: 'var(--text-secondary, #94a3b8)'
          }}
        >
          <span>
            Page {pagination.page || 1} of {pagination.totalPages || 1}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange && pagination.onPageChange(pagination.page - 1)}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid var(--border-color, #1e293b)',
                backgroundColor: 'var(--bg-card, #151e2d)',
                color: 'var(--text-primary, #f8fafc)',
                cursor: pagination.page <= 1 ? 'not-allowed' : 'pointer',
                opacity: pagination.page <= 1 ? 0.5 : 1
              }}
            >
              Previous
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => pagination.onPageChange && pagination.onPageChange(pagination.page + 1)}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                border: '1px solid var(--border-color, #1e293b)',
                backgroundColor: 'var(--bg-card, #151e2d)',
                color: 'var(--text-primary, #f8fafc)',
                cursor: pagination.page >= pagination.totalPages ? 'not-allowed' : 'pointer',
                opacity: pagination.page >= pagination.totalPages ? 0.5 : 1
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

