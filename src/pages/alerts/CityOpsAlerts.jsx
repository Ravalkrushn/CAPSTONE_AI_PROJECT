import React, { useState } from 'react';
import { RefreshCw, Search, Filter, AlertTriangle, AlertCircle, CheckCircle2, Info, ChevronRight, X, Clock, MapPin, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockAlerts = [
  { id: 'ALT-1001', title: 'Severe Flooding Risk', type: 'Weather-Related Risk', zone: 'Downtown Center', severity: 'Critical', status: 'New', dept: 'Emergency Response', created: '10 mins ago', updated: '10 mins ago', desc: 'Heavy rainfall expected to exceed drainage capacity in the next 2 hours.', recommended: 'Deploy sandbags and issue evacuation warnings for Zone 1.' },
  { id: 'ALT-1002', title: 'Traffic Gridlock', type: 'Traffic Congestion', zone: 'North Highway', severity: 'High', status: 'In Progress', dept: 'Traffic Control', created: '1 hour ago', updated: '15 mins ago', desc: 'Major accident blocking 3 lanes causing 5-mile backup.', recommended: 'Divert traffic to Route 1 and dispatch emergency medical services.' },
  { id: 'ALT-1003', title: 'Power Grid Fluctuation', type: 'Infrastructure Issue', zone: 'Industrial Park', severity: 'Medium', status: 'Acknowledged', dept: 'Public Utilities', created: '3 hours ago', updated: '1 hour ago', desc: 'Voltage drops detected in Sector 4 substation.', recommended: 'Send maintenance crew for inspection.' },
  { id: 'ALT-1004', title: 'Noise Complaint Spikes', type: 'Public Safety', zone: 'University District', severity: 'Low', status: 'Resolved', dept: 'Police Dept', created: '1 day ago', updated: '2 hours ago', desc: 'Multiple 311 calls regarding loud music in residential area.', recommended: 'Dispatch patrol car to issue warning.' }
];

const mockAnomalies = [
  { id: 'ANM-2025-010', title: 'Unusual Traffic Spike', category: 'Traffic Congestion', zone: 'Downtown Center', severity: 'Critical', confidence: '94%', detectedAt: '10 mins ago', status: 'New', assignedTo: 'Unassigned' },
  { id: 'ANM-2025-009', title: 'Suspicious PM2.5 Increase', category: 'Air Pollution', zone: 'North Industrial', severity: 'High', confidence: '88%', detectedAt: '1 hour ago', status: 'Investigating', assignedTo: 'John Doe' },
  { id: 'ANM-2025-008', title: 'Sensor Disconnect', category: 'Infrastructure Issue', zone: 'South Park', severity: 'Medium', confidence: '100%', detectedAt: '3 hours ago', status: 'Resolved', assignedTo: 'Jane Smith' },
  { id: 'ANM-2025-007', title: 'Abnormal Water Pressure', category: 'Water Supply', zone: 'Westside Residential', severity: 'Low', confidence: '72%', detectedAt: '5 hours ago', status: 'Dismissed', assignedTo: 'System' },
];

export default function CityOpsAlerts() {
  const [activeTab, setActiveTab] = useState('alerts');
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);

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
          <p className="page-subtitle">Review city alerts, investigate anomalies, and monitor operational incidents.</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Assigned City: Metropolis City | Last updated: Just now (Demo Data)</div>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Total Active Alerts</h3><Activity size={18} className="text-primary"/></div>
          <div className="kpi-value">42</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Critical Alerts</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value">3</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">High-Priority Alerts</h3><AlertCircle size={18} className="text-warning"/></div>
          <div className="kpi-value">14</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Unresolved Anomalies</h3><Info size={18} className="text-primary"/></div>
          <div className="kpi-value">8</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card-header"><h3 className="kpi-title">Alerts Resolved Today</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value">26</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0' }}>
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div 
              style={{ paddingBottom: '1rem', cursor: 'pointer', fontWeight: activeTab === 'alerts' ? 600 : 400, color: activeTab === 'alerts' ? 'var(--text-primary)' : 'var(--text-muted)', borderBottom: activeTab === 'alerts' ? '2px solid var(--accent-primary)' : '2px solid transparent' }}
              onClick={() => setActiveTab('alerts')}
            >
              Alerts
            </div>
            <div 
              style={{ paddingBottom: '1rem', cursor: 'pointer', fontWeight: activeTab === 'anomalies' ? 600 : 400, color: activeTab === 'anomalies' ? 'var(--text-primary)' : 'var(--text-muted)', borderBottom: activeTab === 'anomalies' ? '2px solid var(--accent-primary)' : '2px solid transparent' }}
              onClick={() => setActiveTab('anomalies')}
            >
              Anomalies
            </div>
          </div>
        </div>
        
        <div className="filter-bar" style={{ background: 'transparent', padding: '1rem' }}>
           <div className="navbar-search" style={{ width: '250px' }}>
             <Search size={16} className="text-muted" />
             <input type="text" placeholder="Search ID or title..." />
           </div>
           <select className="form-select">
             <option>All Zones</option>
             <option>Downtown Center</option>
           </select>
           <select className="form-select">
             <option>All Severities</option>
             <option>Critical</option>
             <option>High</option>
           </select>
           <select className="form-select">
             <option>All Statuses</option>
             <option>New</option>
             <option>In Progress</option>
           </select>
           <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/> Filter</button>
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
                {mockAlerts.map(alt => (
                  <tr key={alt.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{alt.id}</td>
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
                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedAlert(alt)}>
                        Details <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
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
                {mockAnomalies.map(anm => (
                  <tr key={anm.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{anm.id}</td>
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
                 {selectedAlert.status === 'New' && <button className="btn btn-primary" style={{ flex: '1 1 calc(50% - 0.5rem)' }}>Acknowledge</button>}
                 <button className="btn btn-secondary" style={{ flex: '1 1 calc(50% - 0.5rem)' }}>Assign Officer</button>
                 {selectedAlert.status !== 'Resolved' && <button className="btn btn-primary" style={{ flex: '1 1 calc(50% - 0.5rem)', background: 'var(--accent-success)', color: 'white' }}>Resolve Alert</button>}
                 <div style={{ width: '100%', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>Demo Actions - Updates are not persisted.</div>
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
                   <label className="form-label">Assigned Investigator (Demo)</label>
                   <select className="form-select" defaultValue={selectedAnomaly.assignedTo}>
                     <option>Unassigned</option>
                     <option>System</option>
                     <option>John Doe</option>
                     <option>Jane Smith</option>
                   </select>
                 </div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 <button className="btn btn-secondary" style={{ flex: '1 1 calc(50% - 0.5rem)' }} disabled={selectedAnomaly.status === 'Investigating'}>Mark as Under Review</button>
                 <button className="btn btn-primary" style={{ flex: '1 1 calc(50% - 0.5rem)' }} disabled={selectedAnomaly.status === 'Resolved'}>Mark as Resolved</button>
                 <div style={{ width: '100%', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>Demo Actions - Updates are not persisted.</div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
