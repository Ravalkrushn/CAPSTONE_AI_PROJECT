import React, { useState } from 'react';
import { RefreshCw, Search, Filter, Lightbulb, Clock, CheckCircle2, CheckSquare, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockRecs = [
  { id: 'REC-2051', title: 'Deploy Sandbags at Zone 1', alertId: 'ALT-1001', category: 'Flood Response', zone: 'Downtown', priority: 'Critical', impact: 'Prevents $5M property damage', status: 'Approved', created: '15 mins ago' },
  { id: 'REC-2052', title: 'Traffic Diversion to Route 1', alertId: 'ALT-1002', category: 'Traffic Management', zone: 'North Highway', priority: 'High', impact: 'Reduces gridlock by 40%', status: 'Implemented', created: '1 hour ago' },
  { id: 'REC-2053', title: 'Substation Voltage Inspection', alertId: 'ALT-1003', category: 'Infrastructure', zone: 'Industrial Park', priority: 'Medium', impact: 'Prevents localized blackout', status: 'Pending Review', created: '3 hours ago' },
  { id: 'REC-2054', title: 'Increase Patrol Frequency', alertId: 'ALT-1004', category: 'Public Safety', zone: 'University District', priority: 'Low', impact: 'Deters noise violations', status: 'Pending Review', created: '1 day ago' }
];

export default function Recommendations() {
  const [selectedRec, setSelectedRec] = useState(null);

  const getPriorityBadge = (priority) => {
    switch(priority) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning'; 
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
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

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Alerts & Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Recommendations</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Recommendations</h1>
          <p className="page-subtitle">Review AI-generated and operational response recommendations.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Recommendations</h3><Lightbulb size={18} className="text-primary"/></div>
          <div className="kpi-value">215</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Pending Review</h3><Clock size={18} className="text-warning"/></div>
          <div className="kpi-value">24</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Approved</h3><CheckCircle2 size={18} className="text-primary"/></div>
          <div className="kpi-value">12</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Implemented</h3><CheckSquare size={18} className="text-success"/></div>
          <div className="kpi-value">179</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Recommendation Log</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '200px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search title or alert..." />
             </div>
             <select className="form-select"><option>Priority: All</option><option>Critical</option></select>
             <select className="form-select"><option>Status: All</option><option>Pending Review</option></select>
             <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/></button>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Rec ID</th>
                <th>Recommendation Title</th>
                <th>Related Alert</th>
                <th>Category</th>
                <th>Zone</th>
                <th>Priority</th>
                <th>Expected Impact</th>
                <th>Status</th>
                <th>Created At</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockRecs.map(rec => (
                <tr key={rec.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{rec.id}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{rec.title}</td>
                  <td><Link to="#" style={{color: 'var(--accent-primary)', textDecoration: 'none'}}>{rec.alertId}</Link></td>
                  <td>{rec.category}</td>
                  <td>{rec.zone}</td>
                  <td>
                    <span className={getPriorityBadge(rec.priority)} style={rec.priority === 'High' ? { backgroundColor: 'rgba(249, 115, 22, 0.1)', color: '#f97316' } : {}}>
                      {rec.priority}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{rec.impact}</td>
                  <td><span className={getStatusBadge(rec.status)}>{rec.status}</span></td>
                  <td style={{ color: 'var(--text-muted)' }}>{rec.created}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedRec(rec)}>
                      Review <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Drawer */}
      {selectedRec && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedRec(null) }}>
          <div className="drawer" style={{ width: '550px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Review Recommendation</h3>
              <button className="action-btn" onClick={() => setSelectedRec(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                 <div>
                   <h2 style={{ margin: '0 0 0.25rem 0' }}>{selectedRec.title}</h2>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedRec.id} • Related: {selectedRec.alertId}</div>
                 </div>
                 <span className={getStatusBadge(selectedRec.status)}>{selectedRec.status}</span>
               </div>
               
               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                   <strong>Suggested Response:</strong> AI analysis based on historical flooding data suggests deploying sandbags at primary intersections in {selectedRec.zone}.
                 </p>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedRec.category}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Priority</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 600 }} className={selectedRec.priority === 'Critical' ? 'text-danger' : 'text-primary'}>
                       {selectedRec.priority}
                     </div>
                   </div>
                   <div style={{ gridColumn: 'span 2', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.25rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Expected Impact</div>
                      <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>{selectedRec.impact}</div>
                   </div>
                   <div style={{ gridColumn: 'span 2', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '0.25rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Risks / Dependencies</div>
                      <div style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>Requires coordination with Emergency Response Team. High resource cost.</div>
                   </div>
                 </div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 {selectedRec.status === 'Pending Review' && (
                   <>
                     <button className="btn btn-primary" style={{ flex: '1 1 calc(50% - 0.5rem)', background: 'var(--accent-success)', color: 'white' }}>Approve</button>
                     <button className="btn btn-danger" style={{ flex: '1 1 calc(50% - 0.5rem)' }}>Reject</button>
                   </>
                 )}
                 {selectedRec.status === 'Approved' && (
                   <button className="btn btn-primary" style={{ flex: '1 1 100%' }}>Mark as Implemented</button>
                 )}
                 <button className="btn btn-secondary" style={{ flex: '1 1 100%' }}>View Related Alert</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
