import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import predictionService from '../../services/predictionService';

export default function AnomalyCenter() {
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await predictionService.getPredictionHistory({ limit: 50 });
      const list = res?.predictions || res?.data || (Array.isArray(res) ? res : []);
      setAnomalies(list.filter(p => p.risk_level === 'HIGH' || p.risk_level === 'CRITICAL'));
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
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Anomaly Center</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">AI Anomaly Detection Center</h1>
          <p className="page-subtitle">High-risk and critical hydrological anomalies detected by ML pipelines.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadData} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Detected Anomalies ({anomalies.length})</h3>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Scanning predictions...
            </div>
          ) : anomalies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No high-risk anomalies detected.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>ID</th><th>Zone</th><th>Type</th><th>Risk Level</th><th>Recommendation</th></tr>
              </thead>
              <tbody>
                {anomalies.map((a, idx) => (
                  <tr key={a._id || idx}>
                    <td style={{ fontFamily: 'monospace' }}>{a.prediction_id || a._id?.slice(-8)}</td>
                    <td style={{ fontWeight: 500 }}>{a.zone_name || 'Ahmedabad'}</td>
                    <td>{a.prediction_type || 'WATERLOGGING'}</td>
                    <td><span className="badge danger"><AlertTriangle size={12} className="inline mr-1" />{a.risk_level}</span></td>
                    <td style={{ fontSize: '0.85rem' }}>{a.recommendation || 'Inspect zone drainage'}</td>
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
