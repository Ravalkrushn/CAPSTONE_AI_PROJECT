import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import predictionService from '../../services/predictionService';

export default function SeverityAnalysis() {
  const [byPriority, setByPriority] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await predictionService.getDashboardStats();
      const data = res?.data || res;
      setByPriority(data?.complaints?.byPriority || []);
    } catch {
      setError('Failed to load severity analysis.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Severity Analysis</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Complaint Severity Analysis</h1>
          <p className="page-subtitle">Live breakdown of complaints by priority tier.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadData} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Priority Distribution</h3>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Loading severity metrics...
            </div>
          ) : byPriority.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No severity data recorded yet.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Priority Level</th>
                  <th>Complaint Count</th>
                </tr>
              </thead>
              <tbody>
                {byPriority.map((p, idx) => (
                  <tr key={p._id || idx}>
                    <td>
                      <span className={`badge ${p._id === 'Critical' || p._id === 'High' ? 'danger' : p._id === 'Medium' ? 'warning' : 'primary'}`}>
                        {p._id || 'Medium'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{p.count}</td>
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
