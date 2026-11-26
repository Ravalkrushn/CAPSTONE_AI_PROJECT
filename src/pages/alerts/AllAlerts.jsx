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
  Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import alertService from '../../services/alertService';

const normalizeAlert = (alt, index = 0) => ({
  id: alt.id || alt._id || `ALT-${1000 + index}`,
  title: alt.title || 'Civic Operational Alert',
  category: alt.category || alt.type || 'Civic Event',
  zone: alt.zone || 'Citywide',
  severity: alt.severity || alt.priority || 'Medium',
  status: alt.status || 'New',
  dept: alt.dept || alt.department || 'Emergency Operations',
  created: alt.created || (alt.published_at ? new Date(alt.published_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'),
  updated: alt.updated || 'Just now',
  desc: alt.desc || alt.description || 'No description available.',
  recommended: alt.recommended || alt.instructions || 'Mobilize regional response squads.'
});

export default function AllAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  // Broadcast Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    category: 'Weather',
    zone: 'Downtown',
    severity: 'High',
    dept: 'Emergency Response',
    desc: '',
    recommended: '',
    is_public: true
  });

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const showNotification = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await alertService.getAllAlerts();
      const rawAlerts = response.data?.alerts || response.data?.data || (Array.isArray(response.data) ? response.data : null);
      if (rawAlerts && Array.isArray(rawAlerts)) {
        setAlerts(rawAlerts.map((a, i) => normalizeAlert(a, i)));
      } else {
        setAlerts([]);
      }
    } catch (err) {
      console.warn('API error fetching all alerts:', err.message);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Broadcast Alert Form Submit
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
        category: broadcastForm.category,
        zone: broadcastForm.zone,
        severity: broadcastForm.severity,
        status: 'New',
        dept: broadcastForm.dept,
        created: 'Just now',
        updated: 'Just now',
        desc: broadcastForm.desc,
        recommended: broadcastForm.recommended || 'Dispatch inspection team.'
      };

      setAlerts(prev => [normalized, ...prev]);
      showNotification(`Civic alert "${broadcastForm.title}" broadcasted successfully!`);
    } catch (err) {
      console.warn('Backend alert creation failed, broadcasting locally:', err.message);
      const localAlert = {
        id: newId,
        title: broadcastForm.title,
        category: broadcastForm.category,
        zone: broadcastForm.zone,
        severity: broadcastForm.severity,
        status: 'New',
        dept: broadcastForm.dept,
        created: 'Just now',
        updated: 'Just now',
        desc: broadcastForm.desc,
        recommended: broadcastForm.recommended || 'Dispatch inspection team.'
      };
      setAlerts(prev => [localAlert, ...prev]);
      showNotification(`Civic alert broadcasted (demo mode)`);
    } finally {
      setActionLoading(false);
      setIsModalOpen(false);
      setBroadcastForm({
        title: '',
        category: 'Weather',
        zone: 'Downtown',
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
      showNotification(`Alert ${alertId} resolved.`);
    } catch (err) {
      console.warn('Backend update failed, resolving locally:', err.message);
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
      showNotification(`Alert ${alertId} acknowledged.`);
    } catch (err) {
      console.warn('Backend update failed, acknowledging locally:', err.message);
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

  const getStatusBadge = (status) => {
    switch(status) {
      case 'New': return 'badge danger';
      case 'Acknowledged': return 'badge warning';
      case 'In Progress': return 'badge primary';
      case 'Resolved': return 'badge success';
      case 'Dismissed': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const filteredAlerts = useMemo(() => {
    return alerts.filter(alt => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || alt.title.toLowerCase().includes(q) || alt.id.toLowerCase().includes(q) || alt.category.toLowerCase().includes(q);
      const matchesSeverity = severityFilter === 'All' || alt.severity === severityFilter;
      const matchesStatus = statusFilter === 'All' || alt.status === statusFilter;
      const matchesDept = deptFilter === 'All' || alt.dept.toLowerCase().includes(deptFilter.toLowerCase());
      return matchesSearch && matchesSeverity && matchesStatus && matchesDept;
    });
  }, [alerts, searchQuery, severityFilter, statusFilter, deptFilter]);

  // Dynamic KPI Stats
  const totalCount = alerts.length;
  const activeCount = alerts.filter(a => a.status !== 'Resolved' && a.status !== 'Dismissed').length;
  const criticalCount = alerts.filter(a => a.severity === 'Critical' && a.status !== 'Resolved').length;
  const ackCount = alerts.filter(a => a.status === 'Acknowledged' || a.status === 'In Progress').length;
  const resolvedCount = alerts.filter(a => a.status === 'Resolved').length;

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Alerts & Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> All Alerts</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">All Alerts</h1>
          <p className="page-subtitle">Monitor, dispatch, investigate, and manage urban operational alerts across city zones.</p>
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
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Alerts</h3><Activity size={18} className="text-primary"/></div>
          <div className="kpi-value">{totalCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Active Alerts</h3><AlertCircle size={18} className="text-warning"/></div>
          <div className="kpi-value">{activeCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Critical Alerts</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value">{criticalCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">In Progress</h3><Info size={18} className="text-primary"/></div>
          <div className="kpi-value">{ackCount}</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value">{resolvedCount}</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Alert Register</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '200px' }}>
               <Search size={16} className="text-muted" />
               <input 
                 type="text" 
                 placeholder="Search alerts..." 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
               />
             </div>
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
             <select className="form-select" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
               <option value="All">All Departments</option>
               <option value="Emergency">Emergency Response</option>
               <option value="Traffic">Traffic Control</option>
               <option value="Utilities">Public Utilities</option>
               <option value="Police">Police Dept</option>
             </select>
             <button 
               className="btn btn-secondary" 
               style={{ padding: '0.4rem 0.5rem' }}
               onClick={() => {
                 setSearchQuery('');
                 setSeverityFilter('All');
                 setStatusFilter('All');
                 setDeptFilter('All');
               }}
               title="Reset filters"
             >
               <Filter size={16}/>
             </button>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Zone</th>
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
                    No alerts match the current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredAlerts.map(alt => (
                  <tr key={alt.id}>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{alt.id}</td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{alt.title}</td>
                    <td>{alt.category}</td>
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
                            title="Mark resolved"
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
                    placeholder="e.g. Major Watermain Rupture & Street Inundation" 
                    value={broadcastForm.title}
                    onChange={(e) => setBroadcastForm(prev => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Category</label>
                    <select 
                      className="form-select"
                      value={broadcastForm.category}
                      onChange={(e) => setBroadcastForm(prev => ({ ...prev, category: e.target.value }))}
                    >
                      <option value="Weather">Weather Risk</option>
                      <option value="Traffic">Traffic Congestion</option>
                      <option value="Infrastructure">Infrastructure Issue</option>
                      <option value="Public Safety">Public Safety</option>
                      <option value="Public Nuisance">Public Nuisance</option>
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
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Downtown, South Zone" 
                      value={broadcastForm.zone}
                      onChange={(e) => setBroadcastForm(prev => ({ ...prev, zone: e.target.value }))}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Responsible Department</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Emergency Response" 
                      value={broadcastForm.dept}
                      onChange={(e) => setBroadcastForm(prev => ({ ...prev, dept: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Incident Description <span style={{ color: 'var(--accent-danger)' }}>*</span></label>
                  <textarea 
                    className="form-input" 
                    rows="3" 
                    placeholder="Provide detailed situational briefing for citizens and officers..." 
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
                    placeholder="e.g. Dispatch repair teams, issue transit detour advisory" 
                    value={broadcastForm.recommended}
                    onChange={(e) => setBroadcastForm(prev => ({ ...prev, recommended: e.target.value }))}
                  />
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

      {/* Details Drawer */}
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
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedAlert.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><MapPin size={12} style={{display:'inline'}}/> Zone</label>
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
    </div>
  );
}
