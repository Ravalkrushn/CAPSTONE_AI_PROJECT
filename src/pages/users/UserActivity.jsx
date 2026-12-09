import React, { useState, useEffect, useCallback } from 'react';
import { Activity, RefreshCw, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function UserActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadActivity = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/users/activity');
      setActivities(res.data?.activities || []);
    } catch {
      setError('Failed to fetch user activity.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>User Activity</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Activity</h1>
          <p className="page-subtitle">Live user actions and operational activity across panels.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadActivity} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>
      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}
      <div className="dashboard-panel">
        <div className="panel-header"><h3 className="panel-title">Activity Feed ({activities.length})</h3></div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted"><Loader2 size={24} className="animate-spin mr-2" /> Loading activity...</div>
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No user activity recorded yet.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead><tr><th>Action</th><th>User</th><th>Role</th><th>Status</th><th>Timestamp</th></tr></thead>
              <tbody>
                {activities.map((a, i) => (
                  <tr key={a._id || i}>
                    <td style={{ fontWeight: 500 }}><Activity size={14} className="inline mr-1 text-primary" />{a.action}</td>
                    <td>{a.actor_email}</td>
                    <td><span className="badge neutral">{a.actor_role}</span></td>
                    <td><span className={`badge ${a.status === 'SUCCESS' ? 'success' : 'warning'}`}>{a.status}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(a.created_at).toLocaleString()}</td>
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
