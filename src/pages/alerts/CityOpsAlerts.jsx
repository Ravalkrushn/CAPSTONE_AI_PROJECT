import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  RefreshCw, 
  Search, 
  Filter, 
  AlertTriangle, 
  AlertCircle, 
  CheckCircle2, 
  Info, 
  ChevronRight, 
  X, 
  Clock, 
  MapPin, 
  Activity, 
  Radio, 
  Send, 
  Loader2, 
  ShieldAlert 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import alertService from '../../services/alertService';
import predictionService from '../../services/predictionService';

const normalizeAlert = (alt, index = 0) => ({
  id: alt.id || alt._id || `ALT-${1000 + index}`,
  title: alt.title || 'Civic Operational Alert',
  type: alt.type || alt.category || 'Weather-Related Risk',
  category: alt.category || alt.type || 'Weather-Related Risk',
  zone: alt.zone || 'Citywide',
  severity: alt.severity || alt.priority || 'Medium',
  status: alt.status || 'New',
  dept: alt.dept || alt.department || 'Emergency Response',
  created: alt.created || (alt.published_at ? new Date(alt.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'),
  updated: alt.updated || 'Just now',
  desc: alt.desc || alt.description || 'No description provided.',
  recommended: alt.recommended || alt.instructions || 'Coordinate with local operational squads.',
  is_public: alt.is_public !== undefined ? alt.is_public : true
});

export default function CityOpsAlerts() {
  const [activeTab, setActiveTab] = useState('alerts');
  const [alerts, setAlerts] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Broadcast Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    category: 'Weather-Related Risk',
    zone: 'Downtown Center',
    severity: 'High',
    dept: 'Emergency Response',
    desc: '',
    recommended: '',
    is_public: true
  });

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const [alertRes, predRes] = await Promise.allSettled([
        alertService.getAllAlerts(),
        predictionService.getPredictionHistory({ limit: 20 })
      ]);

      if (alertRes.status === 'fulfilled') {
        const rawAlerts = alertRes.value.data?.alerts || alertRes.value.data?.data || (Array.isArray(alertRes.value.data) ? alertRes.value.data : []);
        if (Array.isArray(rawAlerts)) {
          setAlerts(rawAlerts.map((a, i) => normalizeAlert(a, i)));
        }
      }

      if (predRes.status === 'fulfilled') {
        const rawPreds = predRes.value?.predictions || predRes.value?.data || (Array.isArray(predRes.value) ? predRes.value : []);
        if (Array.isArray(rawPreds)) {
          const highRiskAnomalies = rawPreds
            .filter(p => (p.risk_level === 'HIGH' || p.risk_level === 'CRITICAL'))
            .map((p, idx) => ({
              id: p.prediction_id || p._id || `ANM-${idx + 1}`,
              title: `${p.zone_name || 'Zone'} Hydrological Inundation Anomaly`,
              category: p.prediction_type || 'Waterlogging Risk',
              zone: p.zone_name || 'Ahmedabad',
              severity: p.risk_level === 'CRITICAL' ? 'Critical' : 'High',
              confidence: `${Math.round((p.risk_score || 0.85) * 100)}%`,
              detectedAt: p.created_at ? new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
              status: 'New',
              assignedTo: 'Ward Dewatering Team'
            }));
          setAnomalies(highRiskAnomalies);
        }
      }
    } catch (err) {
      console.warn('API error fetching alerts and anomalies:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Broadcast Form Submit
  const handleBroadcastSubmit = async (e) => {
    e.preventDefault();
    if (!broadcastForm.title || !broadcastForm.desc) return;
    setActionLoading(true);
    
    const newId = `ALT-${Math.floor(Math.random() * 9000 + 1000)}`;
    const payload = {
      title: broadcastForm.title,
      description: broadcastForm.desc,
      category: broadcastForm.category,
      priority: broadcastForm.severity,
      zone: broadcastForm.zone,
      instructions: broadcastForm.recommended,
      status: 'New',
      is_public: broadcastForm.is_public
    };

    try {
      const res = await alertService.createAlert(payload);
      const createdObj = res.data?.alert || res.data?.data || null;
      const normalized = createdObj ? normalizeAlert(createdObj) : {
        id: newId,
        title: broadcastForm.title,
        type: broadcastForm.category,
        category: broadcastForm.category,
        zone: broadcastForm.zone,
        severity: broadcastForm.severity,
        status: 'New',
        dept: broadcastForm.dept,
        created: 'Just now',
        updated: 'Just now',
        desc: broadcastForm.desc,
        recommended: broadcastForm.recommended || 'Immediate precautionary deployment.',
        is_public: broadcastForm.is_public
      };

      setAlerts(prev => [normalized, ...prev]);
      showNotification(`Civic alert "${broadcastForm.title}" broadcasted successfully!`);
    } catch (err) {
      console.warn('Backend broadcast failed, broadcasting to local state:', err.message);
      const localAlert = {
        id: newId,
        title: broadcastForm.title,
        type: broadcastForm.category,
        category: broadcastForm.category,
        zone: broadcastForm.zone,
        severity: broadcastForm.severity,
        status: 'New',
        dept: broadcastForm.dept,
        created: 'Just now',
        updated: 'Just now',
        desc: broadcastForm.desc,
        recommended: broadcastForm.recommended || 'Immediate precautionary deployment.',
        is_public: broadcastForm.is_public
      };
      setAlerts(prev => [localAlert, ...prev]);
      showNotification(`Civic alert broadcasted (demo mode)`);
    } finally {
      setActionLoading(false);
      setIsModalOpen(false);
      setBroadcastForm({
        title: '',
        category: 'Weather-Related Risk',
        zone: 'Downtown Center',
        severity: 'High',
        dept: 'Emergency Response',
        desc: '',
        recommended: '',
        is_public: true
      });
    }
  };

  // Resolve Alert Action
  const handleResolveAlert = async (alertId) => {
    setActionLoading(true);
    try {
      await alertService.updateAlertStatus(alertId, 'Resolved');
      showNotification(`Alert ${alertId} marked as Resolved.`);
    } catch (err) {
      console.warn('Backend status update failed, applying locally:', err.message);
      showNotification(`Alert ${alertId} resolved (demo mode).`);
    } finally {
      setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'Resolved', updated: 'Just now' } : a));
      if (selectedAlert && selectedAlert.id === alertId) {
        setSelectedAlert(prev => ({ ...prev, status: 'Resolved', updated: 'Just now' }));
      }
      setActionLoading(false);
    }
  };

  // Acknowledge Alert Action
  const handleAcknowledgeAlert = async (alertId) => {
    setActionLoading(true);
    try {
      await alertService.updateAlertStatus(alertId, 'In Progress');
      showNotification(`Alert ${alertId} acknowledged and set to In Progress.`);
    } catch (err) {
      console.warn('Backend status update failed, applying locally:', err.message);
      showNotification(`Alert ${alertId} acknowledged (demo mode).`);
    } finally {
      setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, status: 'In Progress', updated: 'Just now' } : a));
      if (selectedAlert && selectedAlert.id === alertId) {
        setSelectedAlert(prev => ({ ...prev, status: 'In Progress', updated: 'Just now' }));
      }
      setActionLoading(false);
    }
  };

  const getSeverityBadge = (severity) => {
    switch(severity) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning';
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'Critical': return 'var(--accent-danger)';
      case 'High': return '#f97316';
      case 'Medium': return 'var(--accent-warning)';
      case 'Low': return 'var(--accent-primary)';
      default: return 'var(--text-muted)';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'New': return 'badge danger';
      case 'Acknowledged': return 'badge warning';
      case 'In Progress': return 'badge primary';
      case 'Investigating': return 'badge warning';
      case 'Resolved': return 'badge success';
      case 'Dismissed': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  // Filtered alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter(alt => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || alt.title.toLowerCase().includes(q) || alt.id.toLowerCase().includes(q);
      const matchesZone = zoneFilter === 'All' || alt.zone === zoneFilter;
      const matchesSeverity = severityFilter === 'All' || alt.severity === severityFilter;
      const matchesStatus = statusFilter === 'All' || alt.status === statusFilter;
      return matchesSearch && matchesZone && matchesSeverity && matchesStatus;
    });
  }, [alerts, searchQuery, zoneFilter, severityFilter, statusFilter]);

  // Dynamic KPI Stats
  const activeAlertsCount = alerts.filter(a => a.status !== 'Resolved' && a.status !== 'Dismissed').length;
  const criticalCount = alerts.filter(a => a.severity === 'Critical' && a.status !== 'Resolved').length;
  const highPriorityCount = alerts.filter(a => a.severity === 'High' && a.status !== 'Resolved').length;
  const unresolvedAnomaliesCount = anomalies.filter(a => a.status !== 'Resolved' && a.status !== 'Dismissed').length;
  const resolvedCount = alerts.filter(a => a.status === 'Resolved').length;

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/city-ops/dashboard" className="breadcrumb-link">City Operations</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Operations & Intelligence</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Alerts & Anomalies</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Alerts & Anomalies</h1>
          <p className="page-subtitle">Review city alerts, dispatch civic warnings, and manage operational incidents.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Assigned Hub: Ahmedabad UrbanPulse Operations | Connected to Mongo DB & AI Pipelines
          </div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary" onClick={fetchAlerts} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            <Radio size={16} /> Broadcast New Alert
          </button>
        </div>
      </div>

      {notification && (
        <div style={{
          padding: '0.75rem 1rem',
          marginBottom: '1.25rem',
          borderRadius: '0.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid var(--accent-success)',
          color: 'var(--accent-success)'
        }}>
          <CheckCircle2 size={18} />
          <span style={{ fontSize: '0.875rem' }}>{notification.msg}</span>
        </div>
      )}

      {/* Dynamic KPI Cards */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Total Active Alerts</h3><Activity size={18} className="text-primary"/></div>
          <div className="kpi-value">{activeAlertsCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Critical Alerts</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value">{criticalCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">High-Priority Alerts</h3><AlertCircle size={18} className="text-warning"/></div>
          <div className="kpi-value">{highPriorityCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Unresolved Anomalies</h3><Info size={18} className="text-primary"/></div>
          <div className="kpi-value">{unresolvedAnomaliesCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Alerts Resolved</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value">{resolvedCount}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0' }}>
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div 
              style={{ paddingBottom: '1rem', cursor: 'pointer', fontWeight: activeTab === 'alerts' ? 600 : 400, color: activeTab === 'alerts' ? 'var(--text-primary)' : 'var(--text-muted)', borderBottom: activeTab === 'alerts' ? '2px solid var(--accent-primary)' : '2px solid transparent' }}
              onClick={() => setActiveTab('alerts')}
            >
              Alerts ({alerts.length})
            </div>
            <div 
              style={{ paddingBottom: '1rem', cursor: 'pointer', fontWeight: activeTab === 'anomalies' ? 600 : 400, color: activeTab === 'anomalies' ? 'var(--text-primary)' : 'var(--text-muted)', borderBottom: activeTab === 'anomalies' ? '2px solid var(--accent-primary)' : '2px solid transparent' }}
              onClick={() => setActiveTab('anomalies')}
            >
              Anomalies ({anomalies.length})
            </div>
          </div>
        </div>
        
        <div className="filter-bar" style={{ background: 'transparent', padding: '1rem' }}>
           <div className="navbar-search" style={{ width: '250px' }}>
             <Search size={16} className="text-muted" />
             <input 
               type="text" 
               placeholder="Search ID or title..." 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
             />
           </div>
           <select className="form-select" value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value)}>
             <option value="All">All Zones</option>
             <option value="Downtown Center">Downtown Center</option>
             <option value="North Highway">North Highway</option>
             <option value="Industrial Park">Industrial Park</option>
             <option value="University District">University District</option>
             <option value="South Zone - Maninagar">South Zone - Maninagar</option>
             <option value="Central Zone - Jamalpur">Central Zone - Jamalpur</option>
           </select>
           <select className="form-select" value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
             <option value="All">All Severities</option>
             <option value="Critical">Critical</option>
             <option value="High">High</option>
             <option value="Medium">Medium</option>
             <option value="Low">Low</option>
           </select>
           <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
             <option value="All">All Statuses</option>
             <option value="New">New</option>
             <option value="In Progress">In Progress</option>
             <option value="Acknowledged">Acknowledged</option>
             <option value="Resolved">Resolved</option>
           </select>
           <button 
             className="btn btn-secondary" 
             style={{ padding: '0.4rem 0.5rem' }}
             onClick={() => {
               setSearchQuery('');
               setZoneFilter('All');
               setSeverityFilter('All');
               setStatusFilter('All');
             }}
           >
             <Filter size={16}/> Reset
           </button>
        </div>

        {activeTab === 'alerts' ? (
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Alert ID</th>
                  <th>Alert Title</th>
                  <th>Alert Type</th>
                  <th>Affected Zone</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Assigned Dept</th>
                  <th>Created At</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAlerts.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No alerts match the selected criteria.
                    </td>
                  </tr>
                ) : (
                  filteredAlerts.map(alt => (
                    <tr key={alt.id}>
                      <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{alt.id}</td>
                      <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{alt.title}</td>
                      <td>{alt.type}</td>
                      <td>{alt.zone}</td>
                      <td>
                        <span className={getSeverityBadge(alt.severity)} style={alt.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                          {alt.severity}
                        </span>
                      </td>
                      <td><span className={getStatusBadge(alt.status)}>{alt.status}</span></td>
                      <td>{alt.dept}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{alt.created}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          {alt.status !== 'Resolved' && (
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem', color: 'var(--accent-success)' }}
                              onClick={() => handleResolveAlert(alt.id)}
                              disabled={actionLoading}
                              title="Resolve this alert"
                            >
                              Resolve
                            </button>
                          )}
                          <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedAlert(alt)}>
                            Details <ChevronRight size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Anomaly ID</th>
                  <th>Anomaly Title</th>
                  <th>Category</th>
                  <th>Affected Zone</th>
                  <th>Severity</th>
                  <th>Confidence</th>
                  <th>Detected At</th>
                  <th>Investigation Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {anomalies.map(anm => (
                  <tr key={anm.id}>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{anm.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{anm.title}</td>
                    <td>{anm.category}</td>
                    <td>{anm.zone}</td>
                    <td>
                      <span className={getSeverityBadge(anm.severity)} style={anm.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                        {anm.severity}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{anm.confidence}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{anm.detectedAt}</td>
                    <td><span className={getStatusBadge(anm.status)}>{anm.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedAnomaly(anm)}>
                        Details <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Broadcast Alert Modal */}
      {isModalOpen && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false) }}>
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: '0.75rem',
            width: '90%',
            maxWidth: '600px',
            margin: 'auto',
            padding: '1.75rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.4)',
            position: 'relative'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Radio size={20} className="text-accent-primary" />
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Broadcast Civic Alert</h3>
              </div>
              <button className="action-btn" onClick={() => setIsModalOpen(false)}><X size={20} /></button>
            </div>

            <form onSubmit={handleBroadcastSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Alert Title <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Flash Flood Warning: Maninagar Underpass" 
                    value={broadcastForm.title}
                    onChange={(e) => setBroadcastForm(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Category / Type</label>
                    <select 
                      className="form-select"
                      value={broadcastForm.category}
                      onChange={(e) => setBroadcastForm(prev => ({ ...prev, category: e.target.value }))}
                    >
                      <option value="Weather-Related Risk">Weather-Related Risk</option>
                      <option value="Traffic Congestion">Traffic Congestion</option>
                      <option value="Waterlogging Risk">Waterlogging Risk</option>
                      <option value="Infrastructure Issue">Infrastructure Issue</option>
                      <option value="Public Safety">Public Safety</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Severity Level</label>
                    <select 
                      className="form-select"
                      value={broadcastForm.severity}
                      onChange={(e) => setBroadcastForm(prev => ({ ...prev, severity: e.target.value }))}
                    >
                      <option value="Critical">Critical</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Affected Zone</label>
                    <select 
                      className="form-select"
                      value={broadcastForm.zone}
                      onChange={(e) => setBroadcastForm(prev => ({ ...prev, zone: e.target.value }))}
                    >
                      <option value="Downtown Center">Downtown Center</option>
                      <option value="North Highway">North Highway</option>
                      <option value="South Zone - Maninagar">South Zone - Maninagar</option>
                      <option value="Central Zone - Jamalpur">Central Zone - Jamalpur</option>
                      <option value="West Zone - Navrangpura">West Zone - Navrangpura</option>
                      <option value="New West - Bodakdev">New West - Bodakdev</option>
                      <option value="Citywide">Citywide</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Responsible Department</label>
                    <select 
                      className="form-select"
                      value={broadcastForm.dept}
                      onChange={(e) => setBroadcastForm(prev => ({ ...prev, dept: e.target.value }))}
                    >
                      <option value="Emergency Response">Emergency Response</option>
                      <option value="Traffic Control">Traffic Control</option>
                      <option value="Public Utilities">Public Utilities</option>
                      <option value="Municipal Drainage">Municipal Drainage</option>
                      <option value="Police Dept">Police Dept</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Incident Description <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                  <textarea 
                    className="form-input" 
                    rows="3" 
                    placeholder="Details about the hazard, impact areas, expected duration..." 
                    value={broadcastForm.desc}
                    onChange={(e) => setBroadcastForm(prev => ({ ...prev, desc: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Recommended Response / Instructions</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Divert transit, avoid underpasses, mobilize pumps" 
                    value={broadcastForm.recommended}
                    onChange={(e) => setBroadcastForm(prev => ({ ...prev, recommended: e.target.value }))}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      className="checkbox-input" 
                      checked={broadcastForm.is_public}
                      onChange={(e) => setBroadcastForm(prev => ({ ...prev, is_public: e.target.checked }))}
                    />
                    Publish to Citizen Public Alerts feed immediately
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                  {actionLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Broadcast Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Alert Details Drawer */}
      {selectedAlert && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAlert(null) }}>
          <div className="drawer" style={{ width: '550px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Alert Details</h3>
              <button className="action-btn" onClick={() => setSelectedAlert(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedAlert.title}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedAlert.id}</div>
                 </div>
                 <span className={getStatusBadge(selectedAlert.status)}>{selectedAlert.status}</span>
               </div>
               
               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                   {selectedAlert.desc}
                 </p>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Alert Type</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedAlert.type}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><MapPin size={12} style={{display:'inline'}}/> Affected Zone</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedAlert.zone}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Severity</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 600 }} className={selectedAlert.severity === 'Critical' ? 'text-danger' : selectedAlert.severity === 'High' ? 'text-warning' : 'text-primary'}>
                       {selectedAlert.severity}
                     </div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assigned Dept</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedAlert.dept}</div>
                   </div>
                   <div style={{ gridColumn: 'span 2', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.25rem', marginTop: '0.5rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Recommended Response</div>
                      <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>{selectedAlert.recommended}</div>
                   </div>
                 </div>
               </div>

               <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '2rem' }}>
                 <div><Clock size={14} style={{display:'inline'}}/> Created: {selectedAlert.created}</div>
                 <div><RefreshCw size={14} style={{display:'inline'}}/> Updated: {selectedAlert.updated}</div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 {selectedAlert.status === 'New' && (
                   <button 
                     className="btn btn-primary" 
                     style={{ flex: '1 1 calc(50% - 0.5rem)' }}
                     onClick={() => handleAcknowledgeAlert(selectedAlert.id)}
                     disabled={actionLoading}
                   >
                     Acknowledge
                   </button>
                 )}
                 {selectedAlert.status !== 'Resolved' && (
                   <button 
                     className="btn btn-primary" 
                     style={{ flex: '1 1 calc(50% - 0.5rem)', background: 'var(--accent-success)', color: 'white' }}
                     onClick={() => handleResolveAlert(selectedAlert.id)}
                     disabled={actionLoading}
                   >
                     Resolve Alert
                   </button>
                 )}
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Anomaly Details Drawer */}
      {selectedAnomaly && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAnomaly(null) }}>
          <div className="drawer" style={{ width: '550px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Anomaly Details</h3>
              <button className="action-btn" onClick={() => setSelectedAnomaly(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0', color: getSeverityColor(selectedAnomaly.severity) }}>
                     {selectedAnomaly.title}
                   </h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                     {selectedAnomaly.id} • {selectedAnomaly.detectedAt}
                   </div>
                 </div>
                 <span className={getStatusBadge(selectedAnomaly.status)}>{selectedAnomaly.status}</span>
               </div>
               
               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                   <strong>Description:</strong> Anomaly detection model flagged this event due to a sudden deviation from the 30-day historical baseline.
                 </p>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedAnomaly.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Affected Zone</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedAnomaly.zone}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Confidence Score</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selectedAnomaly.confidence}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Severity</label>
                     <div style={{ fontSize: '0.875rem', color: getSeverityColor(selectedAnomaly.severity), fontWeight: 600 }}>{selectedAnomaly.severity}</div>
                   </div>
                 </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Investigation Status</h4>
               <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                 <div className="form-group" style={{ margin: 0 }}>
                   <label className="form-label">Assigned Investigator</label>
                   <select className="form-select" defaultValue={selectedAnomaly.assignedTo}>
                     <option>Unassigned</option>
                     <option>System</option>
                     <option>John Doe</option>
                     <option>Jane Smith</option>
                   </select>
                 </div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 <button 
                   className="btn btn-secondary" 
                   style={{ flex: '1 1 calc(50% - 0.5rem)' }} 
                   disabled={selectedAnomaly.status === 'Investigating'}
                   onClick={() => {
                     setAnomalies(prev => prev.map(a => a.id === selectedAnomaly.id ? { ...a, status: 'Investigating' } : a));
                     setSelectedAnomaly(prev => ({ ...prev, status: 'Investigating' }));
                   }}
                 >
                   Mark as Under Review
                 </button>
                 <button 
                   className="btn btn-primary" 
                   style={{ flex: '1 1 calc(50% - 0.5rem)' }} 
                   disabled={selectedAnomaly.status === 'Resolved'}
                   onClick={() => {
                     setAnomalies(prev => prev.map(a => a.id === selectedAnomaly.id ? { ...a, status: 'Resolved' } : a));
                     setSelectedAnomaly(prev => ({ ...prev, status: 'Resolved' }));
                   }}
                 >
                   Mark as Resolved
                 </button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
