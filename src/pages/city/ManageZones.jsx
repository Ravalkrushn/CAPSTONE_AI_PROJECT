import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, MapPin, AlertTriangle, Loader2, CheckCircle2, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import predictionService from '../../services/predictionService';

export default function ManageZones() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const loadZones = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await predictionService.getZones();
      const list = res?.zones || res?.data || (Array.isArray(res) ? res : []);
      setZones(Array.isArray(list) ? list : []);
    } catch (err) {
      setError('Failed to fetch municipal zones.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadZones();
  }, [loadZones]);

  const filtered = zones.filter(z =>
    !search.trim() ||
    z.name?.toLowerCase().includes(search.toLowerCase()) ||
    z.zone_id?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Dashboard</Link> /{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Manage Zones</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Manage Municipal Zones</h1>
          <p className="page-subtitle">View and monitor Ahmedabad municipal zones from MongoDB.</p>
        </div>
        <button className="btn btn-secondary" onClick={loadZones} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger mb-4 flex items-center gap-2">
          <AlertTriangle size={18} /> <span>{error}</span>
        </div>
      )}

      <div className="dashboard-panel">
        <div className="panel-header flex justify-between items-center">
          <h3 className="panel-title">Zones ({filtered.length})</h3>
          <div className="navbar-search" style={{ width: '220px' }}>
            <Search size={16} className="text-muted" />
            <input
              type="text"
              placeholder="Search zone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={24} className="animate-spin mr-2" /> Loading zones...
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={28} className="text-accent-success mb-2" />
              <p>No zones matching your search.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Zone ID</th>
                  <th>Name</th>
                  <th>Risk Tier</th>
                  <th>Elevation</th>
                  <th>Drainage Capacity</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((z, idx) => (
                  <tr key={z.zone_id || z._id || idx}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{z.zone_id || `Z-${idx + 1}`}</td>
                    <td style={{ fontWeight: 500 }}><MapPin size={14} className="inline mr-1 text-primary" />{z.name}</td>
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
