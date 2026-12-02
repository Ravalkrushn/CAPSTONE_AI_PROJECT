import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, MapPin, AlertTriangle, MessageSquareWarning, BellRing, Loader2, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import predictionService from '../../services/predictionService';

export default function CityOverview() {
  const [stats, setStats] = useState(null);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, zonesRes] = await Promise.allSettled([
        predictionService.getDashboardStats(),
        predictionService.getZones()
      ]);
      if (statsRes.status === 'fulfilled' && (statsRes.value?.success || statsRes.value?.data)) {
        setStats(statsRes.value.data);
      }
      if (zonesRes.status === 'fulfilled') {
        const list = zonesRes.value?.zones || zonesRes.value?.data || (Array.isArray(zonesRes.value) ? zonesRes.value : []);
        setZones(Array.isArray(list) ? list : []);
      }
    } catch (err) {
      setError('Failed to load city overview telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const overview = stats?.overview || {};

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>City Overview</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Ahmedabad City Overview</h1>
          <p className="page-subtitle">Live municipal zone health, active alerts, and complaint distribution.</p>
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

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Monitored Zones</h3><MapPin size={18} className="text-primary" /></div>
          <div className="kpi-value">{zones.length || overview.totalZones || 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">High-Risk Zones</h3><AlertTriangle size={18} className="text-danger" /></div>
          <div className="kpi-value text-danger">{overview.highRiskZones ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Active Alerts</h3><BellRing size={18} className="text-warning" /></div>
          <div className="kpi-value">{overview.activeAlerts ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Total Complaints</h3><MessageSquareWarning size={18} className="text-primary" /></div>
          <div className="kpi-value">{overview.totalComplaints ?? 0}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Municipal Zones Registry</h3>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Loading zones...
            </div>
          ) : zones.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No zones found in database.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Zone ID</th>
                  <th>Zone Name</th>
                  <th>Risk Level</th>
                  <th>Elevation (m)</th>
                  <th>Drainage Index</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z, idx) => (
                  <tr key={z.zone_id || z._id || idx}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{z.zone_id || `Z-${idx + 1}`}</td>
                    <td style={{ fontWeight: 500 }}>{z.name}</td>
                    <td>
                      <span className={`badge ${z.current_risk === 'CRITICAL' || z.current_risk === 'HIGH' ? 'danger' : z.current_risk === 'MEDIUM' ? 'warning' : 'success'}`}>
                        {z.current_risk || 'LOW'}
                      </span>
                    </td>
                    <td>{z.elevation_m ?? z.elevation_avg_m ?? 50} m</td>
                    <td>{Math.round((z.drainage_index ?? z.drainage_capacity_score ?? 0.6) * 100)}%</td>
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
