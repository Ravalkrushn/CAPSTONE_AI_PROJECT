import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import predictionService from '../../services/predictionService';

export default function RiskAnalysis() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await predictionService.getZones();
      setZones(res?.zones || res?.data || (Array.isArray(res) ? res : []));
    } catch {
      setError('Failed to load zone risk analysis.');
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
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Risk Analysis</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Municipal Risk Analysis</h1>
          <p className="page-subtitle">Live hydrological and drainage vulnerability assessment per zone.</p>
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
          <h3 className="panel-title">Zone Risk Matrix</h3>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Analyzing zone risk...
            </div>
          ) : zones.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No zones found.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Zone</th>
                  <th>Risk Tier</th>
                  <th>Elevation (m)</th>
                  <th>Drainage Index</th>
                  <th>Vulnerability Score</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z, idx) => {
                  const drain = z.drainage_index ?? z.drainage_capacity_score ?? 0.6;
                  const score = Math.round((1 - drain) * 100);
                  return (
                    <tr key={z.zone_id || idx}>
                      <td style={{ fontWeight: 500 }}>{z.name}</td>
                      <td><span className={`badge ${z.current_risk === 'CRITICAL' || z.current_risk === 'HIGH' ? 'danger' : 'primary'}`}>{z.current_risk || 'MEDIUM'}</span></td>
                      <td>{z.elevation_m ?? z.elevation_avg_m ?? 50} m</td>
                      <td>{Math.round(drain * 100)}%</td>
                      <td style={{ fontWeight: 600 }}>{score} / 100</td>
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
