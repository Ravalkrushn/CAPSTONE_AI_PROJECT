import React, { useState } from 'react';
import { ShieldCheck, Activity, Users, AlertTriangle, ChevronRight, X, Search, Filter, RefreshCw, Download, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockAuditLogs = [
  { id: 'AUD-8829', timestamp: '2026-10-10 14:32:11', actor: 'admin@urbanpulse.ai', action: 'User Created', module: 'User Management', resource: 'User ID: 1045', result: 'Success', ip: '192.168.1.45' },
  { id: 'AUD-8828', timestamp: '2026-10-10 13:15:44', actor: 'system', action: 'Report Exported', module: 'Analytics', resource: 'City Analytics CSV', result: 'Success', ip: 'internal' },
  { id: 'AUD-8827', timestamp: '2026-10-10 11:05:22', actor: 'jdoe@urbanpulse.ai', action: 'Role Changed', module: 'User Management', resource: 'User ID: 1012', result: 'Failure', ip: '192.168.1.112' },
  { id: 'AUD-8826', timestamp: '2026-10-09 16:45:00', actor: 'admin@urbanpulse.ai', action: 'System Setting Changed', module: 'Settings', resource: 'Alert Thresholds', result: 'Success', ip: '192.168.1.45' },
  { id: 'AUD-8825', timestamp: '2026-10-09 09:30:15', actor: 'sarah.k@urbanpulse.ai', action: 'Alert Status Changed', module: 'Operations', resource: 'Alert ID: AL-902', result: 'Success', ip: '10.0.0.55' }
];

export default function AuditLogs() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const getResultBadge = (result) => {
    return result === 'Success' ? 'badge success' : 'badge danger';
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/admin/dashboard" className="breadcrumb-link">Admin</Link> / 
        <span style={{ color: 'var(--text-muted)' }}> Security & Audit</span> / 
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Audit Logs</span>
      </div>

      <div className="page-header">
        <div>
          <h1 className="page-title">Audit Logs</h1>
          <p className="page-subtitle">Review administrative actions and changes recorded across UrbanPulse AI.</p>
        </div>
        <div className="navbar-actions">
          <button className="btn btn-secondary"><Download size={16} /> Export</button>
          <button className="btn btn-secondary"><RefreshCw size={16} /> Refresh</button>
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Total Audit Events</h3><FileText size={16} className="text-primary"/></div>
          <div className="kpi-value">12,450</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Administrative Actions</h3><ShieldCheck size={16} className="text-primary"/></div>
          <div className="kpi-value">3,120</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Failed Actions</h3><AlertTriangle size={16} className="text-danger"/></div>
          <div className="kpi-value text-danger">45</div>
        </div>
        <div className="kpi-card" style={{ gridColumn: 'span 1' }}>
          <div className="kpi-card-header"><h3 className="kpi-title">Unique Actors</h3><Users size={16} className="text-primary"/></div>
          <div className="kpi-value">18</div>
        </div>
      </div>

      <div className="dashboard-panel">
        <div className="panel-header" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-muted)' }} />
            <input type="text" className="form-input" placeholder="Search event ID, actor, or action..." style={{ paddingLeft: '2.5rem' }} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="form-select" style={{ width: '150px' }}>
            <option>All Modules</option>
            <option>User Management</option>
            <option>Settings</option>
            <option>Operations</option>
          </select>
          <select className="form-select" style={{ width: '150px' }}>
            <option>All Results</option>
            <option>Success</option>
            <option>Failure</option>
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
                <th>Actor</th>
                <th>Action</th>
                <th>Module</th>
                <th>Affected Resource</th>
                <th>Result</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {mockAuditLogs.map(log => (
                <tr key={log.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{log.id}</td>
                  <td>{log.timestamp}</td>
                  <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{log.actor}</td>
                  <td>{log.action}</td>
                  <td>{log.module}</td>
                  <td>{log.resource}</td>
                  <td><span className={getResultBadge(log.result)}>{log.result}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setSelectedEvent(log)}>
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
               <div style={{ marginBottom: '1.5rem', background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                 <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{selectedEvent.id}</div>
                 <h2 style={{ margin: '0.25rem 0' }}>{selectedEvent.action}</h2>
                 <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                   <span className={getResultBadge(selectedEvent.result)}>{selectedEvent.result}</span>
                   <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{selectedEvent.timestamp}</span>
                 </div>
               </div>

               <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Actor</label>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 500 }}>{selectedEvent.actor}</div>
                 </div>
                 <div style={{ display: 'flex', gap: '1rem' }}>
                   <div style={{ flex: 1 }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Module</label>
                     <div style={{ fontSize: '0.875rem' }}>{selectedEvent.module}</div>
                   </div>
                   <div style={{ flex: 1 }}>
                     <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Source / IP Address</label>
                     <div style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{selectedEvent.ip}</div>
                   </div>
                 </div>
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Affected Resource</label>
                   <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{selectedEvent.resource}</div>
                 </div>
               </div>
               
               {selectedEvent.result === 'Success' && (
                 <div>
                   <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Recorded Changes</label>
                   <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.25rem', fontSize: '0.875rem', fontFamily: 'monospace' }}>
                     {'{ "status": "active", "updated_at": "2026-10-10T14:32:11Z" }'}
                   </div>
                 </div>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
