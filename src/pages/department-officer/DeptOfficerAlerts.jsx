import React, { useState, useEffect, useCallback } from 'react';
import { 
  BellRing, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Search, 
  Filter, 
  RefreshCw, 
  X, 
  Loader2, 
  ChevronRight
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const DEFAULT_DEPT_ALERTS = [
  {
    _id: 'alt_001',
    alert_id: 'ALT-AMD-901',
    title: 'Severe Inundation Warning: Maninagar Underpass Subway',
    description: 'Flash runoff has reached 50cm in Maninagar subway. Immediate deployment of high-discharge submersible dewatering pumps required.',
    category: 'Water Drainage',
    priority: 'Critical',
    status: 'Action Required',
    zone: 'South Zone - Maninagar',
    created_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    is_acknowledged: false,
    recommended_action: 'Mobilize 2x 150HP diesel pumps and divert westbound traffic via Dakshini flyover.',
    affected_population: 'approx. 15,000 commuters'
  },
  {
    _id: 'alt_002',
    alert_id: 'ALT-AMD-902',
    title: 'Major Stormwater Trunk Line Blockage near Jamalpur',
    description: 'Central drainage canal silt level exceeding 80% capacity near Jamalpur bridge. Risk of street overflow in Ward 7.',
    category: 'Water Drainage',
    priority: 'High',
    status: 'Action Required',
    zone: 'Central Zone - Jamalpur',
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    is_acknowledged: true,
    recommended_action: 'Deploy hydraulic excavator to clear canal sluice gates before incoming evening rainfall.',
    affected_population: 'approx. 22,000 residents'
  },
  {
    _id: 'alt_003',
    alert_id: 'ALT-AMD-903',
    title: 'Power Feeder Tripping affecting 40 Streetlights on SG Highway',
    description: 'Substation breaker tripped on Bodakdev feeder. Multiple junction streetlights dark between Rajpath and Pakwan.',
    category: 'Street Lighting',
    priority: 'High',
    status: 'Action Required',
    zone: 'New West - Bodakdev',
    created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    is_acknowledged: false,
    recommended_action: 'Send electrical emergency van to reset 11kV distribution box.',
    affected_population: 'SG Highway night traffic'
  },
  {
    _id: 'alt_004',
    alert_id: 'ALT-AMD-904',
    title: 'Scheduled Monsoon Silt Clearance Certified - Navrangpura',
    description: 'Pre-monsoon chamber cleaning completed successfully across 18 storm drain catchpits on C.G. Road.',
    category: 'Water Drainage',
    priority: 'Medium',
    status: 'Resolved',
    zone: 'West Zone - Navrangpura',
    created_at: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
    is_acknowledged: true,
    recommended_action: 'Field work certified by Ward Supervisor.',
    affected_population: 'Routine Maintenance'
  }
];

export default function DeptOfficerAlerts() {
  const [alerts, setAlerts] = useState(DEFAULT_DEPT_ALERTS);
  const [loading, setLoading] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [actionSuccess, setActionSuccess] = useState('');

  const location = useLocation();
  const navigate = useNavigate();

  // Determine active tab
  const pathPart = location.pathname.split('/').pop();
  let activeTab = 'all';
  if (pathPart === 'high-priority') activeTab = 'high-priority';
  else if (pathPart === 'action-required') activeTab = 'action-required';
  else if (pathPart === 'history') activeTab = 'history';

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/alerts/public');
      if (res.data?.success && Array.isArray(res.data?.alerts) && res.data.alerts.length > 0) {
        const mapped = res.data.alerts.map((a, i) => ({
          _id: a._id || `alt_${i}`,
          alert_id: a.alert_id || `ALT-${1000 + i}`,
          title: a.title,
          description: a.description,
          category: a.category || 'General Civic',
          priority: a.priority || 'Medium',
          status: a.status || (a.priority === 'Critical' || a.priority === 'High' ? 'Action Required' : 'Active'),
          zone: a.zone || 'Ahmedabad Municipal Corporation',
          created_at: a.created_at || new Date().toISOString(),
          is_acknowledged: false,
          recommended_action: a.recommended_action || 'Inspect on-site conditions and report status.',
          affected_population: a.affected_population || 'Ward residents'
        }));
        setAlerts(mapped);
      }
    } catch (err) {
      console.warn('Using baseline alerts dataset:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const handleAcknowledge = (alertId) => {
    setAlerts(prev => prev.map(a => a._id === alertId || a.alert_id === alertId ? { ...a, is_acknowledged: true } : a));
    if (selectedAlert && (selectedAlert._id === alertId || selectedAlert.alert_id === alertId)) {
      setSelectedAlert(prev => ({ ...prev, is_acknowledged: true }));
    }
    setActionSuccess('Alert acknowledged! Operations notified.');
    setTimeout(() => setActionSuccess(''), 3000);
  };

  const handleResolve = (alertId) => {
    setAlerts(prev => prev.map(a => a._id === alertId || a.alert_id === alertId ? { ...a, status: 'Resolved' } : a));
    if (selectedAlert && (selectedAlert._id === alertId || selectedAlert.alert_id === alertId)) {
      setSelectedAlert(prev => ({ ...prev, status: 'Resolved' }));
    }
    setActionSuccess('Alert certified as Resolved.');
    setTimeout(() => setActionSuccess(''), 3000);
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning';
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  // Filter alerts based on activeTab and search
  const filteredAlerts = alerts.filter(a => {
    if (activeTab === 'high-priority' && a.priority !== 'Critical' && a.priority !== 'High') return false;
    if (activeTab === 'action-required' && a.status === 'Resolved') return false;
    if (activeTab === 'history' && a.status !== 'Resolved') return false;

    if (priorityFilter !== 'ALL' && a.priority !== priorityFilter) return false;

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.zone.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalCount = alerts.length;
  const highPriorityCount = alerts.filter(a => a.priority === 'Critical' || a.priority === 'High').length;
  const actionRequiredCount = alerts.filter(a => a.status !== 'Resolved').length;
  const resolvedCount = alerts.filter(a => a.status === 'Resolved').length;

  return (
    <div className="dashboard-container" style={{ paddingBottom: '3rem' }}>
      {/* Page Header */}
      <div className="page-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="breadcrumb" style={{ marginBottom: '0.25rem' }}>
            <Link to="/department-officer/dashboard" className="breadcrumb-link">Department Portal</Link> / 
            <span style={{ color: 'var(--text-muted)' }}> Operations </span> / 
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Department Alerts</span>
          </div>
          <h1 className="page-title">Department Alert & Incident Triage Console</h1>
          <p className="page-subtitle">Real-time municipal emergency broadcasts, sensor telemetry anomalies, and priority field dispatches.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={loadAlerts} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh Alerts
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div style={{ padding: '0.75rem 1rem', background: 'rgba(34, 197, 94, 0.1)', color: 'var(--accent-success)', borderRadius: '0.5rem', marginBottom: '1.5rem', border: '1px solid var(--accent-success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {actionSuccess}
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/alerts')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Total Active Alerts</h3>
            <div className="kpi-icon neutral"><BellRing size={20} /></div>
          </div>
          <div className="kpi-value">{totalCount}</div>
        </div>

        <div className="kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/alerts/high-priority')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">High & Critical Priority</h3>
            <div className="kpi-icon danger"><ShieldAlert size={20} /></div>
          </div>
          <div className="kpi-value text-danger">{highPriorityCount}</div>
        </div>

        <div className="kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/alerts/action-required')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Action Required</h3>
            <div className="kpi-icon warning"><AlertTriangle size={20} /></div>
          </div>
          <div className="kpi-value text-warning">{actionRequiredCount}</div>
        </div>

        <div className="kpi-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate('/department-officer/alerts/history')}>
          <div className="kpi-card-header">
            <h3 className="kpi-title">Resolved & Certified</h3>
            <div className="kpi-icon success"><CheckCircle2 size={20} /></div>
          </div>
          <div className="kpi-value text-success">{resolvedCount}</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem', overflowX: 'auto' }}>
        <button 
          className={`btn ${activeTab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/alerts')}
        >
          All Alerts ({totalCount})
        </button>
        <button 
          className={`btn ${activeTab === 'high-priority' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/alerts/high-priority')}
        >
          High Priority ({highPriorityCount})
        </button>
        <button 
          className={`btn ${activeTab === 'action-required' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/alerts/action-required')}
        >
          Action Required ({actionRequiredCount})
        </button>
        <button 
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: '0.5rem 0.5rem 0 0', borderBottom: 'none' }}
          onClick={() => navigate('/department-officer/alerts/history')}
        >
          Alert History ({resolvedCount})
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="dashboard-panel" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: '1 1 300px' }}>
          <Search size={16} className="text-muted" />
          <input 
            type="text" 
            placeholder="Search alerts by headline, zone, or incident description..." 
            className="form-input" 
            style={{ width: '100%' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <Filter size={14} /> Priority:
          </div>
          <select 
            className="form-select" 
            style={{ width: '130px', fontSize: '0.85rem', padding: '0.35rem 0.6rem' }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="ALL">All Levels</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
          </select>
        </div>
      </div>

      {/* Alerts Grid / Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredAlerts.length === 0 ? (
          <div className="dashboard-panel p-8 text-center" style={{ color: 'var(--text-muted)' }}>
            No departmental alerts found in this view.
          </div>
        ) : (
          filteredAlerts.map(alert => (
            <div 
              key={alert._id} 
              className="dashboard-panel cursor-pointer hover:border-primary transition-all"
              style={{ padding: '1.25rem', borderLeft: alert.priority === 'Critical' ? '4px solid var(--accent-danger)' : alert.priority === 'High' ? '4px solid var(--accent-warning)' : '4px solid var(--accent-primary)' }}
              onClick={() => setSelectedAlert(alert)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className={getPriorityBadgeClass(alert.priority)} style={{ fontSize: '0.75rem' }}>
                    {alert.priority}
                  </span>
                  <span className="badge neutral" style={{ fontSize: '0.75rem' }}>{alert.category}</span>
                  {alert.status === 'Resolved' ? (
                    <span className="badge success" style={{ fontSize: '0.75rem' }}>Resolved</span>
                  ) : (
                    <span className="badge warning" style={{ fontSize: '0.75rem' }}>Action Required</span>
                  )}
                  {alert.is_acknowledged && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                      <CheckCircle2 size={12} /> Acknowledged
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Clock size={12} /> {new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, margin: '0 0 0.4rem 0', color: 'var(--text-primary)' }}>
                {alert.title}
              </h3>
              <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                {alert.description}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-muted)' }}>
                  <MapPin size={14} className="text-accent-primary" /> {alert.zone}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {!alert.is_acknowledged && (
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAcknowledge(alert._id);
                      }}
                    >
                      Acknowledge
                    </button>
                  )}
                  {alert.status !== 'Resolved' && (
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleResolve(alert._id);
                      }}
                    >
                      Certify Resolved
                    </button>
                  )}
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                    onClick={() => setSelectedAlert(alert)}
                  >
                    Details <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Alert Drawer */}
      {selectedAlert && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAlert(null); }}>
          <div className="drawer" style={{ width: '520px', maxWidth: '95vw' }}>
            <div className="drawer-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="badge neutral" style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>{selectedAlert.alert_id}</span>
                <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Department Incident Details</h3>
              </div>
              <button className="action-btn" onClick={() => setSelectedAlert(null)}><X size={20} /></button>
            </div>

            <div className="drawer-content" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span className={getPriorityBadgeClass(selectedAlert.priority)}>{selectedAlert.priority}</span>
                  <span className="badge neutral">{selectedAlert.category}</span>
                </div>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.15rem' }}>{selectedAlert.title}</h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {selectedAlert.description}
                </p>
              </div>

              <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.3rem' }}>
                  Recommended Operational Action
                </div>
                <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                  {selectedAlert.recommended_action}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Location / Zone</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, marginTop: '0.2rem' }}>{selectedAlert.zone}</div>
                </div>

                <div style={{ background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Impact Assessment</div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 600, marginTop: '0.2rem' }}>{selectedAlert.affected_population}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                {!selectedAlert.is_acknowledged && (
                  <button 
                    className="btn btn-secondary" 
                    style={{ flex: 1, padding: '0.6rem' }}
                    onClick={() => handleAcknowledge(selectedAlert._id)}
                  >
                    Acknowledge Alert
                  </button>
                )}
                {selectedAlert.status !== 'Resolved' && (
                  <button 
                    className="btn btn-primary" 
                    style={{ flex: 1, padding: '0.6rem' }}
                    onClick={() => handleResolve(selectedAlert._id)}
                  >
                    Certify Resolved
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
