import React, { useState, useEffect, useCallback } from 'react';
import { Database, RefreshCw, Loader2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function DataQuality() {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadQuality = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/data/quality');
      setChecks(res.data?.checks || []);
    } catch {
      setError('Failed to fetch data quality metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuality();
  }, [loadQuality]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Data Quality</span>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Data Quality</h1>
          <p className="page-subtitle">Live dataset validation and schema integrity.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadQuality} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>
      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}
      <div className="dashboard-panel">
        <div className="panel-header"><h3 className="panel-title">Dataset Quality Checks</h3></div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted"><Loader2 size={24} className="animate-spin mr-2" /> Validating datasets...</div>
          ) : (
            <table className="data-table">
              <thead><tr><th>Dataset</th><th>Rows</th><th>Columns</th><th>Completeness</th><th>Status</th></tr></thead>
              <tbody>
                {checks.map((c, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}><Database size={14} className="inline mr-1 text-primary" />{c.dataset}</td>
                    <td>{c.rows}</td>
                    <td>{c.columns}</td>
                    <td>{c.completeness}</td>
                    <td><span className={`badge ${c.status === 'Passed' ? 'success' : 'warning'}`}>{c.status}</span></td>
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
