import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Search, Filter, Lightbulb, Clock, CheckCircle2, ChevronRight, X, AlertTriangle, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import alertService from '../../services/alertService';
import predictionService from '../../services/predictionService';

export default function Recommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRec, setSelectedRec] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchRecommendations = useCallback(async () => {
    setLoading(true);
    try {
      const [alertRes, predRes] = await Promise.allSettled([
        alertService.getAllAlerts(),
        predictionService.getPredictionHistory({ limit: 20 })
      ]);

      const items = [];
      let counter = 1;

      if (predRes.status === 'fulfilled') {
        const rawPreds = predRes.value?.predictions || predRes.value?.data || (Array.isArray(predRes.value) ? predRes.value : []);
        if (Array.isArray(rawPreds)) {
          rawPreds.forEach(p => {
            if (p.recommendation) {
              items.push({
                id: `REC-${2000 + counter++}`,
                title: p.recommendation,
                alertId: p.prediction_id || 'AI-INFERENCE',
                category: p.prediction_type || 'Hydrological Risk',
                zone: p.zone_name || 'Ahmedabad',
                priority: p.risk_level === 'CRITICAL' ? 'Critical' : p.risk_level === 'HIGH' ? 'High' : 'Medium',
                impact: `Mitigates inundation impact in ${p.zone_name || 'Zone'}`,
                status: 'Approved',
                created: p.created_at ? new Date(p.created_at).toLocaleTimeString() : 'Recent'
              });
            }
          });
        }
      }

      if (alertRes.status === 'fulfilled') {
        const rawAlerts = alertRes.value?.data?.alerts || alertRes.value?.data?.data || (Array.isArray(alertRes.value?.data) ? alertRes.value.data : []);
        if (Array.isArray(rawAlerts)) {
          rawAlerts.forEach(a => {
            if (a.instructions || a.description) {
              items.push({
                id: `REC-${2000 + counter++}`,
                title: a.instructions || a.description,
                alertId: a.id || a._id || 'CIVIC-ALERT',
                category: a.category || 'Civic Operations',
                zone: a.zone || 'Ahmedabad',
                priority: a.priority || 'Medium',
                impact: `Civic response for ${a.title}`,
                status: a.status === 'Resolved' ? 'Implemented' : 'Pending Review',
                created: a.published_at ? new Date(a.published_at).toLocaleTimeString() : 'Recent'
              });
            }
          });
        }
      }

      setRecommendations(items);
    } catch (err) {
      console.warn('Error fetching recommendations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  const getPriorityBadge = (priority) => {
    switch((priority || '').toLowerCase()) {
      case 'critical': return 'badge danger';
      case 'high': return 'badge warning'; 
      case 'medium': return 'badge primary';
      case 'low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Pending Review': return 'badge warning';
      case 'Approved': return 'badge primary';
      case 'Implemented': return 'badge success';
      case 'Rejected': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  const criticalCount = recommendations.filter(r => r.priority?.toLowerCase() === 'critical').length;
  const pendingCount = recommendations.filter(r => r.status === 'Pending Review').length;
  const implementedCount = recommendations.filter(r => r.status === 'Implemented').length;

  const filteredRecs = recommendations.filter(r => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return r.title.toLowerCase().includes(q) || r.zone.toLowerCase().includes(q) || r.category.toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Alerts & Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Recommendations</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">AI Operational Recommendations</h1>
          <p className="page-subtitle">Real-time mitigation recommendations synthesized from ML forecasts and civic sensor telemetry.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={fetchRecommendations} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
          </button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Recommendations</h3><Lightbulb size={18} className="text-primary"/></div>
          <div className="kpi-value">{recommendations.length}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Critical Priority</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value text-danger">{criticalCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Pending Review</h3><Clock size={18} className="text-warning"/></div>
          <div className="kpi-value text-warning">{pendingCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Implemented</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value text-success">{implementedCount}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header flex justify-between items-center">
          <h3 className="panel-title">Recommendations Feed</h3>
          <div className="navbar-search" style={{ width: '220px' }}>
            <Search size={16} className="text-muted" />
            <input 
              type="text" 
              placeholder="Search recommendations..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="table-container">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted">
              <Loader2 size={28} className="animate-spin text-accent-primary mr-2" />
              <span>Synthesizing recommendations...</span>
            </div>
          ) : filteredRecs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted text-sm">
              <CheckCircle2 size={32} className="text-accent-success mb-2" />
              <p>No operational recommendations pending.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rec ID</th>
                  <th>Recommendation Action</th>
                  <th>Originating Entity</th>
                  <th>Sector</th>
                  <th>Zone</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecs.map(rec => (
                  <tr key={rec.id}>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{rec.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{rec.title}</td>
                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{rec.alertId}</td>
                    <td>{rec.category}</td>
                    <td>{rec.zone}</td>
                    <td><span className={getPriorityBadge(rec.priority)}>{rec.priority}</span></td>
                    <td><span className={getStatusBadge(rec.status)}>{rec.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setSelectedRec(rec)}>
                        Review <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedRec && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedRec(null); }}>
          <div className="drawer" style={{ width: '480px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Recommendation Details</h3>
              <button className="action-btn" onClick={() => setSelectedRec(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
              <h2>{selectedRec.title}</h2>
              <p style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedRec.id} • {selectedRec.zone}</p>
              <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', margin: '1rem 0' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Projected Municipal Impact</div>
                <p style={{ margin: 0, fontSize: '0.875rem' }}>{selectedRec.impact}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
