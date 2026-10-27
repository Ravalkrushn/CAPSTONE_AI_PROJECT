import React, { useState } from 'react';
import { ShieldAlert, AlertTriangle, AlertCircle, HelpCircle, Search, Filter, RefreshCw, ChevronRight, X, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockSecurityEvents = [
  { id: 'SEC-10045', timestamp: '2026-10-10 16:30:00', type: 'Repeated Failed Login Attempts', severity: 'High', description: '5 failed login attempts within 1 minute.', actor: 'unknown_user', source: '198.51.100.22', status: 'Unresolved' },
  { id: 'SEC-10044', timestamp: '2026-10-10 14:15:22', type: 'Unauthorized Access Attempt', severity: 'Critical', description: 'Attempt to access restricted API endpoint /api/users/export without proper role.', actor: 'jdoe@urbanpulse.ai', source: '203.0.113.42', status: 'Under Investigation' },
  { id: 'SEC-10043', timestamp: '2026-10-09 11:20:15', type: 'Role or Permission Changes', severity: 'Medium', description: 'Admin role granted to user.', actor: 'admin@urbanpulse.ai', source: '192.168.1.45', status: 'Resolved' },
  { id: 'SEC-10042', timestamp: '2026-10-08 09:05:11', type: 'Suspicious Session Activity', severity: 'Low', description: 'User session active from two geographically distant IPs within 10 minutes.', actor: 'sarah.k@urbanpulse.ai', source: 'Multiple IPs', status: 'Resolved' }
];

export default function SecurityEvents() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'Critical': return 'badge danger';
      case 'High': return 'badge warning';
      case 'Medium': return 'badge primary';
      case 'Low': return 'badge neutral';
      default: return 'badge neutral';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Resolved': return 'badge success';
      case 'Under Investigation': return 'badge warning';
      case 'Unresolved': return 'badge danger';
      default: return 'badge neutral';
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Security & Audit</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Security Events</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Security Events</h1>
          <p className="page-subtitle">Display security-relevant events that may require investigation.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Security Events</h3><ShieldAlert size={16} className="text-primary"/></div>
          <div className="kpi-value">1,245</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">High-Severity Events</h3><AlertTriangle size={16} className="text-warning"/></div>
          <div className="kpi-value text-warning">85</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Failed Auth Events</h3><AlertCircle size={16} className="text-danger"/></div>
          <div className="kpi-value">320</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1', border: '1px solid var(--accent-danger)' }}>
          <div className="kpi-card-header"><h3 className="kpi-title" style={{color: 'var(--accent-danger)'}}>Unresolved Events</h3><HelpCircle size={16} className="text-danger"/></div>
          <div className="kpi-value text-danger">12</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
            <input type="text" className="form-input" placeholder="Search event ID, category, or summary..." style={{ paddingLeft: '2.5rem' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="form-select" style={{ width: '150px' }}>
            <option>All Severities</option>
            <option>Critical</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <select className="form-select" style={{ width: '150px' }}>
            <option>All Statuses</option>
            <option>Unresolved</option>
            <option>Under Investigation</option>
            <option>Resolved</option>
          </select>
          <select className="form-select" style={{ width: '150px' }}>
            <option>Last 7 Days</option>
            <option>Last 30 Days</option>
          </select>
          <button className="btn btn-secondary"><Filter size={16} /> More Filters</button>
        </div>
        
        <div className="table-container" style={{ margin: 0, border: 'none', borderRadius: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Event ID</th>
                <th>Timestamp</th>
                <th>Event Type</th>
                <th>Severity</th>
                <th>Description</th>
                <th>Actor / Account</th>
                <th>Source IP</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockSecurityEvents.map(evt => (
                <tr key={evt.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{evt.id}</td>
                  <td>{evt.timestamp}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{evt.type}</td>
                  <td><span className={getSeverityBadge(evt.severity)}>{evt.severity}</span></td>
                  <td><div style={{ maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={evt.description}>{evt.description}</div></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <User size={14} className="text-muted" />
                      <span style={{ fontSize: '0.875rem' }}>{evt.actor}</span>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>{evt.source}</td>
                  <td><span className={getStatusBadge(evt.status)}>{evt.status}</span></td>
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
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Security Event Details</h3>
              <button className="action-btn" onClick={() => setSelectedEvent(null)}><X size={20} /></button>
            </div>
            <div className="drawer-content">
               <div style={{ marginBottom: '1.5rem', background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedEvent.id}</div>
                   <span className={getStatusBadge(selectedEvent.status)}>{selectedEvent.status}</span>
                 </div>
                 <h2 style={{ margin: '0.25rem 0', fontSize: '1.125rem' }}>{selectedEvent.type}</h2>
                 <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                   <span className={getSeverityBadge(selectedEvent.severity)}>{selectedEvent.severity}</span>
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selectedEvent.timestamp}</span>
                 </div>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Event Description</label>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{selectedEvent.description}</div>
                 </div>

                 <div style={{ display: 'flex', gap: '1rem' }}>
                   <div style={{ flex: 1 }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Actor / Account</label>
                     <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{selectedEvent.actor}</div>
                   </div>
                   <div style={{ flex: 1 }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source IP Address</label>
                     <div style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{selectedEvent.source}</div>
                   </div>
                 </div>

                 <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                   <h4 style={{ margin: '0 0 1rem 0' }}>Investigation Workflow</h4>
                   <div className="form-group" style={{ marginBottom: '1rem' }}>
                     <label className="form-label">Update Status</label>
                     <select className="form-select" defaultValue={selectedEvent.status}>
                       <option value="Unresolved">Unresolved</option>
                       <option value="Under Investigation">Under Investigation</option>
                       <option value="Resolved">Resolved</option>
                     </select>
                   </div>
                   <div className="form-group" style={{ marginBottom: '1rem' }}>
                     <label className="form-label">Investigation Notes</label>
                     <textarea className="form-input" rows="3" placeholder="Add investigation note here..."></textarea>
                   </div>
                   <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Save Investigation Updates</button>
                 </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
