import React, { useState, useEffect, useCallback } from 'react';
import { ShieldAlert, RefreshCw, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/security/audit-logs');
      setLogs(res.data?.logs || []);
    } catch {
      setError('Failed to fetch audit logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Audit Logs</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Audit Logs</h1>
          <p className="page-subtitle">Immutable record of administrative actions and system changes.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadLogs} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>
      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}
      <div className="dashboard-panel">
        <div className="panel-header"><h3 className="panel-title">Audit Ledger ({logs.length})</h3></div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted"><Loader2 size={24} className="animate-spin mr-2" /> Loading audit logs...</div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No audit log entries recorded yet.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead><tr><th>Action</th><th>Actor</th><th>Role</th><th>Status</th><th>Timestamp</th></tr></thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={log._id || i}>
                    <td style={{ fontWeight: 500 }}><ShieldAlert size={14} className="inline mr-1 text-primary" />{log.action}</td>
                    <td>{log.actor_email}</td>
                    <td><span className="badge neutral">{log.actor_role}</span></td>
                    <td><span className="badge success">{log.status}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(log.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
