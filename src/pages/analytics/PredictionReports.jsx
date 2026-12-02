import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, BrainCircuit, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import predictionService from '../../services/predictionService';

export default function PredictionReports() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await predictionService.getPredictionHistory({ limit: 50 });
      setHistory(res?.predictions || res?.data || (Array.isArray(res) ? res : []));
    } catch {
      setError('Failed to load prediction reports.');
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
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Prediction Reports</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">AI Prediction Reports</h1>
          <p className="page-subtitle">Live audit of ML waterlogging and NLP inference outputs.</p>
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
          <h3 className="panel-title">Recent ML Inferences ({history.length})</h3>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Loading prediction reports...
            </div>
          ) : history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No prediction records logged yet.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Zone</th>
                  <th>Type</th>
                  <th>Risk Level</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h, idx) => (
                  <tr key={h._id || h.prediction_id || idx}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{h.prediction_id || h._id?.slice(-8)}</td>
                    <td style={{ fontWeight: 500 }}><BrainCircuit size={14} className="inline mr-1 text-primary" />{h.zone_name || 'Ahmedabad'}</td>
                    <td>{h.prediction_type || 'WATERLOGGING'}</td>
                    <td><span className={`badge ${h.risk_level === 'CRITICAL' || h.risk_level === 'HIGH' ? 'danger' : 'primary'}`}>{h.risk_level || 'LOW'}</span></td>
                    <td style={{ color: 'var(--text-muted)' }}>{h.source || 'ml_service'}</td>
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
