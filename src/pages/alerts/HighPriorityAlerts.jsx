import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Search, Filter, AlertTriangle, AlertCircle, Clock, CheckCircle2, ChevronRight, X, MapPin, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import alertService from '../../services/alertService';

export default function HighPriorityAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchHighAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await alertService.getAllAlerts();
      const raw = res.data?.alerts || res.data?.data || (Array.isArray(res.data) ? res.data : []);
      if (Array.isArray(raw)) {
        const filtered = raw.filter(a => {
          const p = (a.priority || a.severity || '').toLowerCase();
          return p === 'critical' || p === 'high';
        }).map((alt, idx) => ({
          id: alt.id || alt._id || `ALT-${idx + 1}`,
          title: alt.title || 'High-Risk Incident',
          severity: alt.priority || alt.severity || 'High',
          zone: alt.zone || 'Ahmedabad',
          detectedAt: alt.published_at ? new Date(alt.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
          status: alt.status || 'New',
          assignedTo: alt.department || alt.dept || 'Emergency Response Squad',
          recommended: alt.instructions || alt.recommended || 'Dispatch immediate response unit.'
        }));
        setAlerts(filtered);
      }
    } catch (err) {
      console.warn('Error fetching high-priority alerts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHighAlerts();
  }, [fetchHighAlerts]);

  const getSeverityBadge = (severity) => {
    return severity === 'Critical' ? 'badge danger' : 'badge warning';
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'New': return 'badge danger';
      case 'Acknowledged': return 'badge warning';
      case 'In Progress': return 'badge primary';
      case 'Resolved': return 'badge success';
      default: return 'badge neutral';
    }
  };

  const criticalCount = alerts.filter(a => a.severity === 'Critical').length;
  const highCount = alerts.filter(a => a.severity === 'High').length;
  const unackCount = alerts.filter(a => a.status === 'New').length;

  const displayedAlerts = alerts.filter(a => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return a.title.toLowerCase().includes(q) || a.zone.toLowerCase().includes(q) || a.id.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Alerts & Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> High-Priority Alerts</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">High-Priority Alerts</h1>
          <p className="page-subtitle">Critical and High severity alerts requiring immediate attention.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={fetchHighAlerts} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Critical Alerts</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value text-danger">{criticalCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High-Severity Alerts</h3><AlertCircle size={18} className="text-warning"/></div>
          <div className="kpi-value text-warning">{highCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1', border: unackCount > 0 ? '1px solid var(--accent-danger)' : 'none' }}>
          <div className="kpi-card-header"><h3 className="kpi-title" style={{color: 'var(--accent-danger)'}}>Unacknowledged</h3><AlertCircle size={18} className="text-danger"/></div>
          <div className="kpi-value text-danger">{unackCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Active Response Teams</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value text-success">{alerts.length > 0 ? alerts.length : 0}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header flex justify-between items-center">
          <h3 className="panel-title">Urgent Incident Feed</h3>
          <div className="navbar-search" style={{ width: '220px' }}>
            <Search size={16} className="text-muted" />
            <input 
              type="text" 
              placeholder="Search high-priority alerts..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={28} className="animate-spin text-accent-primary mr-2" />
              <span>Scanning active emergency alerts...</span>
            </div>
          ) : displayedAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={32} className="text-accent-success mb-2" />
              <p>No high-priority or critical alerts currently active.</p>
              <p className="text-xs">Municipal operations are within normal parameters.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Alert ID</th>
                  <th>Title</th>
                  <th>Severity</th>
                  <th>Zone</th>
                  <th>Detected</th>
                  <th>Status</th>
                  <th>Assigned Squad</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayedAlerts.map(alt => (
                  <tr key={alt.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{alt.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{alt.title}</td>
                    <td><span className={getSeverityBadge(alt.severity)}>{alt.severity}</span></td>
                    <td>{alt.zone}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{alt.detectedAt}</td>
                    <td><span className={getStatusBadge(alt.status)}>{alt.status}</span></td>
                    <td>{alt.assignedTo}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setSelectedAlert(alt)}>
                        View <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedAlert && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAlert(null); }}>
          <div className="drawer" style={{ width: '480px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>High-Priority Incident Detail</h3>
              <button className="action-btn" onClick={() => setSelectedAlert(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
              <h2>{selectedAlert.title}</h2>
              <p style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedAlert.id} • {selectedAlert.zone}</p>
              <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', margin: '1rem 0' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Operational Instructions</div>
                <p style={{ margin: 0, fontSize: '0.875rem' }}>{selectedAlert.recommended}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
