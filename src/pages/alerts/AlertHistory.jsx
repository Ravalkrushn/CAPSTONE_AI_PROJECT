import React, { useState } from 'react';
import { RefreshCw, Search, Filter, History, PlusCircle, Info, CheckCircle2, XCircle, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockEvents = [
  { id: 'EVT-9001', alertId: 'ALT-1001', alertTitle: 'Severe Flooding Risk', type: 'Status Change', oldStatus: 'New', newStatus: 'Acknowledged', actor: 'Admin User', timestamp: '10 mins ago', notes: 'Checked sensors and initiated protocol.' },
  { id: 'EVT-9002', alertId: 'ALT-1002', alertTitle: 'Traffic Gridlock - I-95', type: 'Assignment', oldStatus: '-', newStatus: 'Unit 44', actor: 'Dispatcher 2', timestamp: '1 hour ago', notes: 'Assigned to Unit 44 for diversion.' },
  { id: 'EVT-9003', alertId: 'ALT-1003', alertTitle: 'Power Grid Fluctuation', type: 'Status Change', oldStatus: 'In Progress', newStatus: 'Resolved', actor: 'Eng. Smith', timestamp: '2 hours ago', notes: 'Substation reset successful.' },
  { id: 'EVT-9004', alertId: 'ALT-1004', alertTitle: 'Noise Complaint Spikes', type: 'Creation', oldStatus: '-', newStatus: 'New', actor: 'System', timestamp: '1 day ago', notes: 'Auto-generated based on 311 volume.' }
];

export default function AlertHistory() {
  const [selectedEvent, setSelectedEvent] = useState(null);

  const getTypeIcon = (type) => {
    switch(type) {
      case 'Status Change': return <Info size={14} className="text-primary" />;
      case 'Assignment': return <CheckCircle2 size={14} className="text-success" />;
      case 'Creation': return <PlusCircle size={14} className="text-warning" />;
      default: return <History size={14} className="text-muted" />;
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Alerts & Operations</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Alert History</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Alert History (Audit Trail)</h1>
          <p className="page-subtitle">Immutable audit record of alert lifecycle events and state changes.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Events</h3><History size={18} className="text-primary"/></div>
          <div className="kpi-value">5,214</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Created</h3><PlusCircle size={18} className="text-warning"/></div>
          <div className="kpi-value">1,245</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Acknowledged</h3><Info size={18} className="text-primary"/></div>
          <div className="kpi-value">1,230</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Resolved</h3><CheckCircle2 size={18} className="text-success"/></div>
          <div className="kpi-value">1,188</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Dismissed</h3><XCircle size={18} className="text-muted"/></div>
          <div className="kpi-value">42</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header">
          <h3 className="panel-title">Audit Log</h3>
          <div className="filter-bar" style={{ marginBottom: 0, padding: 0, border: 'none', background: 'transparent' }}>
             <div className="navbar-search" style={{ width: '200px' }}>
               <Search size={16} className="text-muted" />
               <input type="text" placeholder="Search ID or description..." />
             </div>
             <select className="form-select"><option>Event Type: All</option><option>Status Change</option></select>
             <select className="form-select"><option>Severity: All</option><option>Critical</option></select>
             <button className="btn btn-secondary" style={{ padding: '0.4rem 0.5rem' }}><Filter size={16}/></button>
          </div>
        </div>
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Event ID</th>
                <th>Alert ID</th>
                <th>Alert Title</th>
                <th>Event Type</th>
                <th>Prev Status</th>
                <th>New Status</th>
                <th>Performed By</th>
                <th>Timestamp</th>
                <th>Notes / Reason</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockEvents.map(evt => (
                <tr key={evt.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{evt.id}</td>
                  <td><Link to="#" style={{color: 'var(--accent-primary)', textDecoration: 'none'}}>{evt.alertId}</Link></td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{evt.alertTitle}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      {getTypeIcon(evt.type)} {evt.type}
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{evt.oldStatus}</td>
                  <td style={{ fontWeight: 500 }}>{evt.newStatus}</td>
                  <td>{evt.actor}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{evt.timestamp}</td>
                  <td style={{ maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-muted)' }}>{evt.notes}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedEvent(evt)}>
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
      {selectedEvent && (
        <div className="drawer-overlay" onClick={(e) => { if (e.target === e.currentTarget) setSelectedEvent(null) }}>
          <div className="drawer" style={{ width: '450px' }}>
            <div className="drawer-header">
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Audit Event Details</h3>
              <button className="action-btn" onClick={() => setSelectedEvent(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ marginBottom: '1.5rem' }}>
                 <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedEvent.id}</div>
                 <h2 style={{ margin: '0.25rem 0' }}>{selectedEvent.type}</h2>
                 <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{selectedEvent.timestamp}</div>
               </div>
               
               <div style={{ background: 'var(--bg-card)', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
                 <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Related Alert</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedEvent.alertId} - {selectedEvent.alertTitle}</div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Performed By</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedEvent.actor}</div>
                   </div>
                   <div style={{ display: 'flex', gap: '1rem' }}>
                     <div style={{ flex: 1, background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '4px' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Previous Status</div>
                        <div>{selectedEvent.oldStatus}</div>
                     </div>
                     <div style={{ flex: 1, background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '4px' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>New Status</div>
                        <div style={{ fontWeight: 600 }}>{selectedEvent.newStatus}</div>
                     </div>
                   </div>
                   <div>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Notes / Reason</label>
                     <div style={{ fontSize: '0.875rem', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '4px', marginTop: '0.25rem' }}>
                       {selectedEvent.notes}
                     </div>
                   </div>
                 </div>
               </div>

               <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                 <button className="btn btn-primary" style={{ flex: '1 1 100%' }}>View Related Alert</button>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
