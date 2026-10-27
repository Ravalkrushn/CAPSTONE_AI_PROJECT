import React, { useState } from 'react';
import { RefreshCw, Search, Filter, Users, UserX, AlertTriangle, Clock, ChevronRight, X, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockDepartments = [
  { id: 'DPT-01', name: 'Public Works', total: 450, open: 120, inProgress: 80, resolved: 250, critical: 12 },
  { id: 'DPT-02', name: 'Water Board', total: 320, open: 85, inProgress: 45, resolved: 190, critical: 8 },
  { id: 'DPT-03', name: 'Traffic Control', total: 580, open: 140, inProgress: 110, resolved: 330, critical: 15 },
  { id: 'DPT-04', name: 'Sanitation', total: 210, open: 40, inProgress: 20, resolved: 150, critical: 1 }
];

const mockAssignmentQueue = [
  { id: 'CMP-8041', title: 'Road Caved In', category: 'Public Infrastructure', severity: 'Critical', zone: 'Downtown', submittedAt: '30 mins ago', dept: 'Unassigned', officer: 'Unassigned' },
  { id: 'CMP-8042', title: 'Sewer Overflow', category: 'Waste Management', severity: 'High', zone: 'East Side', submittedAt: '1 hour ago', dept: 'Unassigned', officer: 'Unassigned' },
  { id: 'CMP-8043', title: 'Broken Traffic Light', category: 'Traffic', severity: 'High', zone: 'North Highway', submittedAt: '2 hours ago', dept: 'Traffic Control', officer: 'Unassigned' }
];

export default function DepartmentAssignment() {
  const [selectedQueueItem, setSelectedQueueItem] = useState(null);

  const getSeverityBadge = (severity) => {
    return severity === 'Critical' ? 'badge danger' : severity === 'High' ? 'badge warning' : 'badge primary';
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Complaint Management</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Department Assignment</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Department Assignment</h1>
          <p className="page-subtitle">Assign complaints to the appropriate municipal department and officers.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Departments</h3><Users size={18} className="text-primary"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Depts with Open Load</h3><Activity size={18} className="text-warning"/></div>
          <div className="kpi-value">8</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Unassigned Complaints</h3><UserX size={18} className="text-danger"/></div>
          <div className="kpi-value text-danger">45</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Pending High-Priority</h3><AlertTriangle size={18} className="text-warning"/></div>
          <div className="kpi-value">18</div>
        </div>
      </div>

      {/* Assignment Queue */}
      <div className="dashboard-panel">
        <div className="panel-header" style={{ borderBottomColor: 'var(--accent-warning)' }}>
          <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} className="text-warning" /> Assignment Queue (Needs Action)
          </h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <select className="form-select"><option>Assignment Status: Unassigned</option></select>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Severity</th>
                <th>Zone</th>
                <th>Submitted At</th>
                <th>Current Dept</th>
                <th>Current Officer</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockAssignmentQueue.map(cmp => (
                <tr key={cmp.id} style={cmp.dept === 'Unassigned' ? { backgroundColor: 'rgba(239, 68, 68, 0.05)' } : {}}>
                  <td style={{ color: 'var(--text-muted)' }}>{cmp.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{cmp.title}</td>
                  <td>{cmp.category}</td>
                  <td>
                    <span className={getSeverityBadge(cmp.severity)} style={cmp.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {cmp.severity}
                    </span>
                  </td>
                  <td>{cmp.zone}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{cmp.submittedAt}</td>
                  <td style={{ fontStyle: cmp.dept === 'Unassigned' ? 'italic' : 'normal', color: cmp.dept === 'Unassigned' ? 'var(--text-danger)' : 'inherit' }}>{cmp.dept}</td>
                  <td style={{ fontStyle: cmp.officer === 'Unassigned' ? 'italic' : 'normal', color: cmp.officer === 'Unassigned' ? 'var(--text-warning)' : 'inherit' }}>{cmp.officer}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-primary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedQueueItem(cmp)}>
                      Assign <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Department Workload */}
      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Department Workload Overview</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '200px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search departments..." />
             </div>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Dept ID</th>
                <th>Department Name</th>
                <th>Total Assigned</th>
                <th>Open Complaints</th>
                <th>In Progress</th>
                <th>Resolved</th>
                <th>High / Critical Open</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockDepartments.map(dpt => (
                <tr key={dpt.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{dpt.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{dpt.name}</td>
                  <td style={{ fontWeight: 600 }}>{dpt.total}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{dpt.open}</td>
                  <td>{dpt.inProgress}</td>
                  <td style={{ color: 'var(--accent-success)' }}>{dpt.resolved}</td>
                  <td style={{ color: 'var(--accent-danger)', fontWeight: 600 }}>{dpt.critical}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
                      Inspect Workload <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assignment Drawer */}
      {selectedQueueItem && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedQueueItem(null) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Assign Complaint</h3>
              <button className="action-btn" onClick={() => setSelectedQueueItem(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ marginBottom: '1.5rem', background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedQueueItem.id}</div>
                 <h2 style={{ margin: '0.25rem 0' }}>{selectedQueueItem.title}</h2>
                 <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                   <span className={getSeverityBadge(selectedQueueItem.severity)} style={selectedQueueItem.severity === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                     {selectedQueueItem.severity}
                   </span>
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Zone: {selectedQueueItem.zone}</span>
                 </div>
               </div>

               <form>
                 <div className="form-group">
                   <label className="form-label">Assign Department *</label>
                   <select className="form-select" defaultValue={selectedQueueItem.dept !== 'Unassigned' ? selectedQueueItem.dept : ''}>
                     <option value="" disabled>Select a department...</option>
                     {mockDepartments.map(d => (
                       <option key={d.id} value={d.name}>{d.name}</option>
                     ))}
                   </select>
                 </div>
                 <div className="form-group">
                   <label className="form-label">Assign Officer (Optional)</label>
                   <select className="form-select">
                     <option>Unassigned</option>
                     <option>Officer A</option>
                     <option>Officer B</option>
                   </select>
                   <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Officers list is filtered based on selected department.</div>
                 </div>
                 <div className="form-group">
                   <label className="form-label">Priority Adjustment</label>
                   <select className="form-select" defaultValue={selectedQueueItem.severity}>
                     <option value="Low">Low</option>
                     <option value="Medium">Medium</option>
                     <option value="High">High</option>
                     <option value="Critical">Critical</option>
                   </select>
                 </div>
                 <div className="form-group">
                   <label className="form-label">Assignment Notes</label>
                   <textarea className="form-input" rows="3" placeholder="Instructions for the department or officer..."></textarea>
                 </div>
               </form>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '2rem' }}>
                 <button className="btn btn-secondary" style={{ flex: '1 1 100%' }}>View Full Complaint Details</button>
               </div>
            </div>
            <div className="drawer-footer">
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedQueueItem(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }}>Confirm Assignment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

