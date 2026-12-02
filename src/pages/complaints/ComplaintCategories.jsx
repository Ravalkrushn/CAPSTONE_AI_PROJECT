import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Tag, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import predictionService from '../../services/predictionService';

export default function ComplaintCategories() {
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await predictionService.getDashboardStats();
      const data = res?.data || res;
      setCategories(data?.complaints?.byCategory || []);
      setTotal(data?.overview?.totalComplaints ?? 0);
    } catch {
      setError('Failed to load complaint categories.');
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
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Complaint Categories</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Complaint Categories</h1>
          <p className="page-subtitle">Live distribution of citizen complaints across municipal categories.</p>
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
          <h3 className="panel-title">Category Breakdown (Total: {total})</h3>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Loading categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No complaint categories recorded yet.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Count</th>
                  <th>Share</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c, idx) => {
                  const pct = total > 0 ? Math.round((c.count / total) * 100) : 0;
                  return (
                    <tr key={c._id || idx}>
                      <td style={{ fontWeight: 500 }}><Tag size={14} className="inline mr-1 text-primary" />{c._id || 'General'}</td>
                      <td>{c.count}</td>
                      <td>{pct}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
