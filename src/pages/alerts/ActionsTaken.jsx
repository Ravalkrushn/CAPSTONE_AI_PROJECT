import React, { useState } from 'react';
import { RefreshCw, Search, Filter, Activity, Clock, CheckCircle2, AlertTriangle, ChevronRight, X, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockActions = [
  { id: 'ACT-5001', alertId: 'ALT-1002', title: 'Traffic Diversion - Route 1', type: 'Traffic Control', zone: 'North Highway', dept: 'Traffic Control', officer: 'Sgt. O\'Connor', started: '1 hour ago', completed: '-', status: 'In Progress' },
  { id: 'ACT-5002', alertId: 'ALT-1001', title: 'Sandbag Deployment', type: 'Emergency Response', zone: 'Downtown', dept: 'Emergency Response', officer: 'Lt. Dan', started: '10 mins ago', completed: '-', status: 'Planned' },
  { id: 'ACT-5003', alertId: 'ALT-1003', title: 'Substation Check', type: 'Maintenance', zone: 'Industrial Park', dept: 'Public Utilities', officer: 'Eng. Smith', started: '2 hours ago', completed: '15 mins ago', status: 'Completed' },
  { id: 'ACT-5004', alertId: 'ALT-1007', title: 'Drone Surveillance', type: 'Reconnaissance', zone: 'East River', dept: 'Drone Unit', officer: 'Op. Chen', started: '1 day ago', completed: '1 day ago', status: 'Failed' }
];

export default function ActionsTaken() {
  const [selectedAction, setSelectedAction] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Planned': return 'badge neutral';
      case 'In Progress': return 'badge primary';
      case 'Completed': return 'badge success';
      case 'Failed': return 'badge danger';
      case 'Cancelled': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Alerts & Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Actions Taken</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Actions Taken</h1>
          <p className="page-subtitle">Track operational responses and resource deployments for alerts.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
          <button className="btn btn-primary" onClick={() => setShowCreateForm(true)}><Play size={16} /> Create Action</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Actions</h3><Activity size={18} className="text-primary"/></div>
          <div className="kpi-value">845</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">In Progress</h3><Clock size={18} className="text-primary"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Completed</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value">820</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Failed / Cancelled</h3><AlertTriangle size={18} className="text-danger"/></div>
          <div className="kpi-value">13</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Operations Log</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '200px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search ID or alert..." />
             </div>
             <select className="form-select"><option>Status: All</option><option>In Progress</option></select>
             <select className="form-select"><option>Dept: All</option><option>Emergency</option></select>
             <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/></button>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Action ID</th>
                <th>Related Alert</th>
                <th>Action Description</th>
                <th>Type</th>
                <th>Zone</th>
                <th>Dept</th>
                <th>Officer</th>
                <th>Started At</th>
                <th>Completed At</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockActions.map(act => (
                <tr key={act.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{act.id}</td>
                  <td><Link to="#" style={{color: 'var(--accent-primary)', textDecoration: 'none'}}>{act.alertId}</Link></td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{act.title}</td>
                  <td>{act.type}</td>
                  <td>{act.zone}</td>
                  <td>{act.dept}</td>
                  <td>{act.officer}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{act.started}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{act.completed}</td>
                  <td><span className={getStatusBadge(act.status)}>{act.status}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedAction(act)}>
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
      {selectedAction && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedAction(null) }}>
          <div className="drawer" style={{ width: '500px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Action Details</h3>
              <button className="action-btn" onClick={() => setSelectedAction(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedAction.title}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedAction.id} • Alert: {selectedAction.alertId}</div>
                 </div>
                 <span className={getStatusBadge(selectedAction.status)}>{selectedAction.status}</span>
               </div>
               
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Type</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedAction.type}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Zone</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedAction.zone}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Responsible Dept</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedAction.dept}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Assigned Officer</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedAction.officer}</div>
                   </div>
               </div>

               <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.875rem' }}>Timeline</h4>
               <div className="timeline" style={{ marginBottom: '2rem' }}>
                  <div className="timeline-item success">
                    <div className="timeline-time">{selectedAction.started}</div>
                    <div className="timeline-content">Action initiated by Admin.</div>
                  </div>
                  {selectedAction.status === 'Completed' && (
                    <div className="timeline-item success">
                      <div className="timeline-time">{selectedAction.completed}</div>
                      <div className="timeline-content">Action marked as completed successfully.</div>
                    </div>
                  )}
                  {selectedAction.status === 'In Progress' && (
                    <div className="timeline-item warning">
                      <div className="timeline-time">Ongoing</div>
                      <div className="timeline-content">Units currently deployed on site.</div>
                    </div>
                  )}
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 {(selectedAction.status === 'In Progress' || selectedAction.status === 'Planned') && (
                    <button className="btn btn-primary" style={{ flex: '1 1 100%' }}>Update Status</button>
                 )}
                 <button className="btn btn-secondary" style={{ flex: '1 1 calc(50% - 0.5rem)' }}>Add Note</button>
                 <button className="btn btn-secondary" style={{ flex: '1 1 calc(50% - 0.5rem)' }}>View Alert</button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Action Form Drawer */}
      {showCreateForm && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowCreateForm(false) }}>
          <div className="drawer" style={{ width: '500px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Create Operational Action</h3>
              <button className="action-btn" onClick={() => setShowCreateForm(false)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <form>
                 <div className="form-group">
                   <label className="form-label">Related Alert ID</label>
                   <input type="text" className="form-input" placeholder="e.g. ALT-1002" />
                 </div>
                 <div className="form-group">
                   <label className="form-label">Action Title</label>
                   <input type="text" className="form-input" placeholder="e.g. Deploy Unit 4" />
                 </div>
                 <div className="form-group">
                   <label className="form-label">Action Type</label>
                   <select className="form-select">
                     <option>Emergency Response</option>
                     <option>Traffic Control</option>
                     <option>Maintenance</option>
                   </select>
                 </div>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div className="form-group">
                     <label className="form-label">Dept</label>
                     <input type="text" className="form-input" placeholder="e.g. Police" />
                   </div>
                   <div className="form-group">
                     <label className="form-label">Officer</label>
                     <input type="text" className="form-input" placeholder="Officer Name" />
                   </div>
                 </div>
                 <div className="form-group">
                   <label className="form-label">Notes</label>
                   <textarea className="form-input" rows="3" placeholder="Additional instructions..."></textarea>
                 </div>
               </form>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowCreateForm(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }}>Submit Action</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
