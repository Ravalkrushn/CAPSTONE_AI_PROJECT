import React, { useState } from 'react';
import { RefreshCw, Search, Filter, AlertTriangle, AlertCircle, CheckCircle2, Info, ChevronRight, X, Clock, MapPin, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockAlerts = [
  { id: 'ALT-1001', title: 'Severe Flooding Risk', category: 'Weather', zone: 'Downtown', severity: 'Critical', status: 'New', dept: 'Emergency Response', created: '10 mins ago', updated: '10 mins ago', desc: 'Heavy rainfall expected to exceed drainage capacity in the next 2 hours.', recommended: 'Deploy sandbags and issue evacuation warnings for Zone 1.' },
  { id: 'ALT-1002', title: 'Traffic Gridlock - I-95', category: 'Traffic', zone: 'North Highway', severity: 'High', status: 'In Progress', dept: 'Traffic Control', created: '1 hour ago', updated: '15 mins ago', desc: 'Major accident blocking 3 lanes causing 5-mile backup.', recommended: 'Divert traffic to Route 1 and dispatch emergency medical services.' },
  { id: 'ALT-1003', title: 'Power Grid Fluctuation', category: 'Infrastructure', zone: 'Industrial Park', severity: 'Medium', status: 'Acknowledged', dept: 'Public Utilities', created: '3 hours ago', updated: '1 hour ago', desc: 'Voltage drops detected in Sector 4 substation.', recommended: 'Send maintenance crew for inspection.' },
  { id: 'ALT-1004', title: 'Noise Complaint Spikes', category: 'Public Nuisance', zone: 'University District', severity: 'Low', status: 'Resolved', dept: 'Police Dept', created: '1 day ago', updated: '2 hours ago', desc: 'Multiple 311 calls regarding loud music in residential area.', recommended: 'Dispatch patrol car to issue warning.' }
];

export default function AllAlerts() {
  const [selectedAlert, setSelectedAlert] = useState(null);

  const getSeverityBadge = (severity) => {
    switch(severity) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning'; // Using warning for high, or inline orange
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
          <p className="page-subtitle">Monitor, investigate, assign, and manage urban operational alerts.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Alerts</h3><Activity size={18} className="text-primary"/></div>
          <div className="kpi-value">1,245</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Active Alerts</h3><AlertCircle size={18} className="text-warning"/></div>
          <div className="kpi-value">42</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Critical Alerts</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value">3</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Acknowledged</h3><Info size={18} className="text-primary"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value">1,188</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Alert Register</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '200px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search alerts..." />
             </div>
             <select className="form-select"><option>All Severities</option><option>Critical</option></select>
             <select className="form-select"><option>All Statuses</option><option>New</option></select>
             <select className="form-select"><option>All Departments</option><option>Emergency</option></select>
             <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/></button>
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
              {mockAlerts.map(alt => (
                <tr key={alt.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{alt.id}</td>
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
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedAlert(alt)}>
                      Details <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
                 {selectedAlert.status === 'New' && <button className="btn btn-primary" style={{ flex: '1 1 calc(50% - 0.5rem)' }}>Acknowledge</button>}
                 <button className="btn btn-secondary" style={{ flex: '1 1 calc(50% - 0.5rem)' }}>Assign Officer</button>
                 {selectedAlert.status !== 'Resolved' && <button className="btn btn-primary" style={{ flex: '1 1 calc(50% - 0.5rem)', background: 'var(--accent-success)', color: 'white' }}>Resolve Alert</button>}
                 <button className="btn btn-secondary" style={{ flex: '1 1 100%' }}>View Related Anomaly</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
