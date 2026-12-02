import React, { useState, useEffect, useCallback } from 'react';
import { Shield, RefreshCw, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function SecurityEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/security/events');
      setEvents(res.data?.events || []);
    } catch {
      setError('Failed to fetch security events.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Security Events</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Security Events</h1>
          <p className="page-subtitle">Security alerts, unauthorized access attempts, and policy events.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadEvents} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>
      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}
      <div className="dashboard-panel">
        <div className="panel-header"><h3 className="panel-title">Security Feed ({events.length})</h3></div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted"><Loader2 size={24} className="animate-spin mr-2" /> Loading security events...</div>
          ) : events.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No security anomalies or policy violations recorded.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead><tr><th>Event</th><th>Actor</th><th>Status</th><th>Timestamp</th></tr></thead>
              <tbody>
                {events.map((evt, i) => (
                  <tr key={evt._id || i}>
                    <td style={{ fontWeight: 500 }}><Shield size={14} className="inline mr-1 text-warning" />{evt.action}</td>
                    <td>{evt.actor_email}</td>
                    <td><span className="badge warning">{evt.status}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(evt.created_at).toLocaleString()}</td>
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
