import React, { useState, useEffect, useCallback } from 'react';
import { History, RefreshCw, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function LoginHistory() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/security/login-history');
      setLogs(res.data?.logs || []);
    } catch {
      setError('Failed to fetch login history.');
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
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Login History</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Login History</h1>
          <p className="page-subtitle">Authentication attempts and session access records.</p>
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
        <div className="panel-header"><h3 className="panel-title">Login Attempts ({logs.length})</h3></div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted"><Loader2 size={24} className="animate-spin mr-2" /> Loading login history...</div>
          ) : logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No login history records found.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead><tr><th>User</th><th>IP Address</th><th>Status</th><th>Timestamp</th></tr></thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={log._id || i}>
                    <td style={{ fontWeight: 500 }}><History size={14} className="inline mr-1 text-primary" />{log.actor_email}</td>
                    <td style={{ fontFamily: 'monospace' }}>{log.ip_address}</td>
                    <td><span className={`badge ${log.status === 'SUCCESS' ? 'success' : 'danger'}`}>{log.status}</span></td>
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
