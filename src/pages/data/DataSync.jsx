import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function DataSync() {
  const [pipelines, setPipelines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSync = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/data/sync');
      setPipelines(res.data?.pipelines || []);
    } catch {
      setError('Failed to fetch data sync status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSync();
  }, [loadSync]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Data Sync</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Synchronization</h1>
          <p className="page-subtitle">Live MongoDB and ML artifact synchronization status.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadSync} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>
      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}
      <div className="dashboard-panel">
        <div className="panel-header"><h3 className="panel-title">Sync Pipelines</h3></div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted"><Loader2 size={24} className="animate-spin mr-2" /> Checking sync status...</div>
          ) : (
            <table className="data-table">
              <thead><tr><th>Pipeline</th><th>Status</th><th>Last Synced</th></tr></thead>
              <tbody>
                {pipelines.map((p, i) => (
                  <tr key={p.id || i}>
                    <td style={{ fontWeight: 500 }}><CheckCircle2 size={14} className="inline mr-1 text-success" />{p.name}</td>
                    <td><span className={`badge ${p.status === 'Synced' ? 'success' : 'warning'}`}>{p.status}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{new Date(p.last_sync).toLocaleString()}</td>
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
