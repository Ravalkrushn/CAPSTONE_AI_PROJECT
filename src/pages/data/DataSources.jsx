import React, { useState, useEffect, useCallback } from 'react';
import { Database, RefreshCw, Loader2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function DataSources() {
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSources = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/data/sources');
      setSources(res.data?.sources || []);
    } catch {
      setError('Failed to fetch data sources.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSources();
  }, [loadSources]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Data Sources</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Sources</h1>
          <p className="page-subtitle">Live connected municipal databases and ML datasets.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadSources} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>
      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}
      <div className="dashboard-panel">
        <div className="panel-header"><h3 className="panel-title">Registered Sources ({sources.length})</h3></div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted"><Loader2 size={24} className="animate-spin mr-2" /> Inspecting data sources...</div>
          ) : (
            <table className="data-table">
              <thead><tr><th>Source</th><th>Type</th><th>Records</th><th>Details</th><th>Status</th></tr></thead>
              <tbody>
                {sources.map((s, i) => (
                  <tr key={s.id || i}>
                    <td style={{ fontWeight: 500 }}><Database size={14} className="inline mr-1 text-primary" />{s.name}</td>
                    <td>{s.type}</td>
                    <td style={{ fontWeight: 600 }}>{s.records}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{s.details}</td>
                    <td><span className={`badge ${s.status === 'Connected' || s.status === 'Active' ? 'success' : 'danger'}`}>{s.status}</span></td>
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
