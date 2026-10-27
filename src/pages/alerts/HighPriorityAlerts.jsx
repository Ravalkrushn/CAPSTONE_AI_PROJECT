import React, { useState } from 'react';
import { RefreshCw, Search, Filter, AlertTriangle, AlertCircle, Clock, CheckCircle2, ChevronRight, X, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockAlerts = [
  { id: 'ALT-1001', title: 'Severe Flooding Risk', severity: 'Critical', zone: 'Downtown', detectedAt: '10 mins ago', timeSince: '10m', status: 'New', assignedTo: 'Unassigned', recommended: 'Deploy sandbags, Evacuate Zone 1' },
  { id: 'ALT-1005', title: 'Chemical Spill Detected', severity: 'Critical', zone: 'Industrial Park', detectedAt: '25 mins ago', timeSince: '25m', status: 'Acknowledged', assignedTo: 'Hazmat Team Alpha', recommended: 'Isolate area, deploy neutralization agents' },
  { id: 'ALT-1002', title: 'Traffic Gridlock - I-95', severity: 'High', zone: 'North Highway', detectedAt: '1 hour ago', timeSince: '1h 5m', status: 'In Progress', assignedTo: 'Unit 44', recommended: 'Divert traffic to Route 1' },
  { id: 'ALT-1006', title: 'Bridge Structural Stress', severity: 'High', zone: 'East River Bridge', detectedAt: '3 hours ago', timeSince: '3h 10m', status: 'New', assignedTo: 'Unassigned', recommended: 'Immediate structural integrity check' }
];

export default function HighPriorityAlerts() {
  const [selectedAlert, setSelectedAlert] = useState(null);

  const getSeverityBadge = (severity) => {
    return severity === 'Critical' ? 'badge danger' : 'badge warning';
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'New': return 'badge danger';
      case 'Acknowledged': return 'badge warning';
      case 'In Progress': return 'badge primary';
      default: return 'badge neutral';
    }
  };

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
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Critical Alerts</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value">2</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High-Severity Alerts</h3><AlertCircle size={18} className="text-warning"/></div>
          <div className="kpi-value">8</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1', border: '1px solid var(--accent-danger)' }}>
          <div className="kpi-card-header"><h3 className="kpi-title" style={{color: 'var(--accent-danger)'}}>Unacknowledged</h3><AlertCircle size={18} className="text-danger"/></div>
          <div className="kpi-value text-danger">3</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Overdue SLAs</h3><Clock size={18} className="text-warning"/></div>
          <div className="kpi-value">1</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Priority Alert Register</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <select className="form-select"><option>Severity: All Priority</option><option>Critical Only</option><option>High Only</option></select>
             <select className="form-select"><option>Zone: All</option><option>Downtown</option></select>
             <select className="form-select"><option>Status: Unresolved</option><option>New</option></select>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Title</th>
                <th>Severity</th>
                <th>Zone</th>
                <th>Detected At</th>
                <th>Time Since</th>
                <th>Status</th>
                <th>Assigned Officer</th>
                <th>Recommended Response</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockAlerts.map(alt => (
                <tr key={alt.id} style={alt.status === 'New' && alt.severity === 'Critical' ? { backgroundColor: 'rgba(239, 68, 68, 0.05)' } : {}}>
                  <td style={{ color: 'var(--text-muted)' }}>{alt.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{alt.title}</td>
                  <td>
                    <span className={getSeverityBadge(alt.severity)} style={alt.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {alt.severity}
                    </span>
                  </td>
                  <td>{alt.zone}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{alt.detectedAt}</td>
                  <td style={{ fontWeight: 600, color: alt.timeSince.includes('h') ? 'var(--accent-warning)' : 'inherit' }}>{alt.timeSince}</td>
                  <td><span className={getStatusBadge(alt.status)}>{alt.status}</span></td>
                  <td style={{ fontStyle: alt.assignedTo === 'Unassigned' ? 'italic' : 'normal', color: alt.assignedTo === 'Unassigned' ? 'var(--text-muted)' : 'inherit' }}>{alt.assignedTo}</td>
                  <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-muted)' }}>{alt.recommended}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedAlert(alt)}>
                      Action <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Drawer (reusing similar structure) */}
      {selectedAlert && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAlert(null) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header" style={selectedAlert.severity === 'Critical' ? { borderBottomColor: 'var(--accent-danger)' } : {}}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={20} className={selectedAlert.severity === 'Critical' ? 'text-danger' : 'text-warning'} />
                {selectedAlert.id}
              </h3>
              <button className="action-btn" onClick={() => setSelectedAlert(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <h2 style={{ margin: '0 0 1rem 0' }}>{selectedAlert.title}</h2>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><MapPin size={12} style={{display:'inline'}}/> Zone</label>
                   <div style={{ fontSize: '0.875rem' }}>{selectedAlert.zone}</div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}><Clock size={12} style={{display:'inline'}}/> Time Since</label>
                   <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{selectedAlert.timeSince}</div>
                 </div>
               </div>

               <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', borderLeft: `4px solid ${selectedAlert.severity === 'Critical' ? 'var(--accent-danger)' : 'var(--accent-warning)'}` }}>
                  <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>Recommended Response</h4>
                  <p style={{ margin: 0, fontSize: '0.875rem' }}>{selectedAlert.recommended}</p>
               </div>

               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                 {selectedAlert.status === 'New' && <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Acknowledge Alert</button>}
                 <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Assign Officer</button>
                 <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Create Operational Action</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
